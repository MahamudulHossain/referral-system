import {
    Referral,
    ReferralStatus,
    ReferralEventType
} from "@prisma/client";
import prisma from "../lib/prisma";
import {
    EligibilityTimeoutError,
    ServiceUnavailableError,
} from "./eligibility-stub";
import { processReferral } from "./processor";
import { scheduler } from "./scheduler";
import { notifyReferralUpdated } from "../lib/broadcast";

const WORKER_ID = process.env.WORKER_ID ?? "worker-1";
const POLL_INTERVAL = 2000;
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000;
const TIMEOUT_RECONCILIATION_DELAY = 8000;
// R6
const PROCESSING_TIMEOUT = TIMEOUT_RECONCILIATION_DELAY;

const sleep = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));

async function processWithRetry(referral: Referral) {
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        try {
            await processReferral(referral);
            return;
        } catch (error) {
            // Retry transient 503 errors
            if (error instanceof ServiceUnavailableError) {
                console.warn(
                    `Referral ${referral.id}: eligibility service unavailable (attempt ${attempt}/${MAX_RETRIES})`
                );

                if (attempt < MAX_RETRIES) {
                    await sleep(RETRY_DELAY);
                    continue;
                }

                console.error(
                    `Referral ${referral.id}: max retries reached, returning to queue`
                );

                await prisma.$transaction([
                    prisma.referral.updateMany({
                        where: {
                            id: referral.id,
                            status: ReferralStatus.PROCESSING,
                        },
                        data: {
                            status: ReferralStatus.PENDING,
                            workerId: null,
                            processingStartedAt: null,
                        },
                    }),

                    prisma.referralEvent.create({
                        data: {
                            referralId: referral.id,
                            type: ReferralEventType.RETRIED,
                            message: "Referral returned to queue",
                        },
                    }),
                ]);

                const updatedReferral = await prisma.referral.findUnique({
                    where: { id: referral.id },
                });

                if (updatedReferral) {
                    await notifyReferralUpdated(updatedReferral.id);
                }

                return;
            }

            // Timeout does NOT mean provider didn't process the request.
            // Wait before making the referral eligible for another attempt.
            if (error instanceof EligibilityTimeoutError) {
                console.warn(
                    `Referral ${referral.id}: eligibility check timed out. Waiting ${TIMEOUT_RECONCILIATION_DELAY / 1000}s before requeueing.`
                );

                await sleep(TIMEOUT_RECONCILIATION_DELAY);

                await prisma.$transaction([
                    prisma.referral.updateMany({
                        where: {
                            id: referral.id,
                            status: ReferralStatus.PROCESSING,
                        },
                        data: {
                            status: ReferralStatus.PENDING,
                            workerId: null,
                            processingStartedAt: null,
                        },
                    }),

                    prisma.referralEvent.create({
                        data: {
                            referralId: referral.id,
                            type: ReferralEventType.RETRIED,
                            message: "Referral returned to queue",
                        },
                    }),
                ]);

                const updatedReferral = await prisma.referral.findUnique({
                    where: { id: referral.id },
                });

                if (updatedReferral) {
                    await notifyReferralUpdated(updatedReferral.id);
                }

                return;
            }

            // Unexpected error
            console.error(
                `Referral ${referral.id}: unexpected error`,
                error
            );

            await prisma.$transaction([
                prisma.referral.updateMany({
                    where: {
                        id: referral.id,
                        status: ReferralStatus.PROCESSING,
                    },
                    data: {
                        status: ReferralStatus.PENDING,
                        workerId: null,
                        processingStartedAt: null,
                    },
                }),

                prisma.referralEvent.create({
                    data: {
                        referralId: referral.id,
                        type: ReferralEventType.RETRIED,
                        message: "Referral returned to queue after unexpected error",
                    },
                }),
            ]);

            const updatedReferral = await prisma.referral.findUnique({
                where: { id: referral.id },
            });

            if (updatedReferral) {
                await notifyReferralUpdated(updatedReferral.id);
            }

            return;
        }
    }
}

async function recoverStaleReferrals() {
    const staleBefore = new Date(Date.now() - PROCESSING_TIMEOUT);

    const staleReferrals = await prisma.referral.findMany({
        where: {
            status: ReferralStatus.PROCESSING,
            processingStartedAt: {
                lt: staleBefore,
            },
        },
        select: {
            id: true,
        },
    });

    if (staleReferrals.length === 0) {
        return;
    }

    const ids = staleReferrals.map((r) => r.id);

    await prisma.$transaction([
        prisma.referral.updateMany({
            where: {
                id: {
                    in: ids,
                },
            },
            data: {
                status: ReferralStatus.PENDING,
                workerId: null,
                processingStartedAt: null,
            },
        }),

        prisma.referralEvent.createMany({
            data: ids.map((id) => ({
                referralId: id,
                type: ReferralEventType.RECOVERED,
                message: "Recovered during worker startup",
            })),
        }),
    ]);

    const recoveredReferrals = await prisma.referral.findMany({
        where: {
            id: {
                in: ids,
            },
        },
    });

    for (const referral of recoveredReferrals) {
        await notifyReferralUpdated(referral.id);
    }

    console.log(
        `Recovered ${ids.length} stale referral(s) back to PENDING`
    );
}

async function processNextReferral() {
    const referral = await prisma.$transaction(async (tx) => {
        const nextReferral = await scheduler.getNextReferral(tx);

        if (!nextReferral) {
            return null;
        }

        const claimed = await tx.referral.updateMany({
            where: {
                id: nextReferral.id,
                status: ReferralStatus.PENDING,
            },
            data: {
                status: ReferralStatus.PROCESSING,
                workerId: WORKER_ID,
                processingStartedAt: new Date(),
            },
        });

        if (claimed.count === 0) {
            return null;
        }

        const processingReferral = {
            ...nextReferral,
            status: ReferralStatus.PROCESSING,
            workerId: WORKER_ID,
            processingStartedAt: new Date(),
        };

        await notifyReferralUpdated(nextReferral.id);

        return processingReferral;
    });

    if (!referral) {
        return;
    }

    await processWithRetry(referral);
}

async function startWorker() {
    console.log(`Worker ${WORKER_ID} starting...`);

    await recoverStaleReferrals();

    console.log(`Worker ${WORKER_ID} ready.`);

    setInterval(() => {
        processNextReferral().catch(console.error);
    }, POLL_INTERVAL);
}

startWorker().catch(console.error);