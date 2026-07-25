import {
    Referral,
    ReferralStatus,
} from "@prisma/client";
import prisma from "../lib/prisma";
import {
    EligibilityTimeoutError,
    ServiceUnavailableError,
} from "./eligibility-stub";
import { processReferral } from "./processor";
import { scheduler } from "./scheduler";

const WORKER_ID = process.env.WORKER_ID ?? "worker-1";
const POLL_INTERVAL = 2000;
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000;
const TIMEOUT_RECONCILIATION_DELAY = 8000;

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

                await prisma.referral.updateMany({
                    where: {
                        id: referral.id,
                        status: ReferralStatus.PROCESSING,
                    },
                    data: {
                        status: ReferralStatus.PENDING,
                        workerId: null,
                        processingStartedAt: null,
                    },
                });

                return;
            }

            // Timeout does NOT mean provider didn't process the request.
            // Wait before making the referral eligible for another attempt.
            if (error instanceof EligibilityTimeoutError) {
                console.warn(
                    `Referral ${referral.id}: eligibility check timed out. Waiting ${TIMEOUT_RECONCILIATION_DELAY / 1000}s before requeueing.`
                );

                await sleep(TIMEOUT_RECONCILIATION_DELAY);

                await prisma.referral.updateMany({
                    where: {
                        id: referral.id,
                        status: ReferralStatus.PROCESSING,
                    },
                    data: {
                        status: ReferralStatus.PENDING,
                        workerId: null,
                        processingStartedAt: null,
                    },
                });

                return;
            }

            // Unexpected error
            console.error(
                `Referral ${referral.id}: unexpected error`,
                error
            );

            await prisma.referral.updateMany({
                where: {
                    id: referral.id,
                    status: ReferralStatus.PROCESSING,
                },
                data: {
                    status: ReferralStatus.PENDING,
                    workerId: null,
                    processingStartedAt: null,
                },
            });

            return;
        }
    }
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

        return nextReferral;
    });

    if (!referral) {
        return;
    }

    await processWithRetry(referral);
}

setInterval(() => {
    processNextReferral().catch(console.error);
}, POLL_INTERVAL);

console.log(`Worker ${WORKER_ID} started...`);