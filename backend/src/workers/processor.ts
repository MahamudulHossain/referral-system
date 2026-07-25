import { Referral, ReferralStatus } from "@prisma/client";
import prisma from "../lib/prisma";
import { runEligibilityCheck } from "./eligibility";

export async function processReferral(referral: Referral) {
    const result = await runEligibilityCheck(
        {
            patientRef: referral.patientName,
            serviceType: referral.serviceType,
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

    return status;
}