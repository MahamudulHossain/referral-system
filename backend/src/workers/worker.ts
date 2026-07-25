import { ReferralStatus } from "@prisma/client";
import prisma from "../lib/prisma";
import { processReferral } from "./processor";
import { scheduler } from "./scheduler";

const WORKER_ID = "worker-1";

async function processNextReferral() {
    const referral = await prisma.$transaction(async (tx) => {
        const next = await scheduler.getNextReferral(tx);

        if (!next) {
            return null;
        }

        const claimed = await tx.referral.updateMany({
            where: {
                id: next.id,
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

        return next;
    });

    if (!referral) {
        return;
    }

    try {
        await processReferral(referral);
    } catch (error) {
        console.error(error);
    }
}

setInterval(processNextReferral, 2000);

console.log("Worker started...");