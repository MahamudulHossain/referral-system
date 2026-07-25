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

    await prisma.referral.update({
        where: {
            id: referral.id,
        },
        data: {
            status,
            workerId: null,
            processingStartedAt: null,
        },
    });

    await prisma.referralEvent.create({
        data: {
            referralId: referral.id,
            type: status,
            message: `Referral ${status.toLowerCase()}`,
        },
    });

    return status;
}