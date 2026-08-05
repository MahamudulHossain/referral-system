import { Referral, ReferralStatus } from "@prisma/client";
import prisma from "../lib/prisma";
import { runEligibilityCheck } from "./eligibility";
import { notifyReferralUpdated } from "../lib/broadcast";

export async function processReferral(referral: Referral) {
    const result = await runEligibilityCheck(
        {
            patientRef: referral.patientName,
            serviceType: referral.serviceType,
            idempotencyKey: referral.id,
        },
        (event) => {
            console.log("Eligibility event:", event);
        }
    );

    const status = result.eligible
        ? ReferralStatus.ACCEPTED
        : ReferralStatus.REJECTED;

    const updated = await prisma.referral.updateMany({
        where: {
            id: referral.id,
            status: ReferralStatus.PROCESSING,
        },
        data: {
            status,
            workerId: null,
            processingStartedAt: null,
        },
    });

    if (updated.count === 0) {
        return;
    }

    await prisma.referralEvent.create({
        data: {
            referralId: referral.id,
            type: status,
            message: `Referral ${status.toLowerCase()}`,
        },
    });

    const updatedReferral = await prisma.referral.findUnique({
        where: { id: referral.id },
    });

    if (updatedReferral) {
        await notifyReferralUpdated(updatedReferral.id);
    }

    return status;
}