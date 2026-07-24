import prisma from "../lib/prisma";
import { CreateReferralInput } from "../validators/referral.validator";
import { ReferralEventType } from "@prisma/client";

async function createReferral(data: CreateReferralInput) {
    return prisma.$transaction(async (tx) => {

        const referral = await tx.referral.create({
            data: {
                patientName: data.patientName,
                clinicName: data.clinicName,
                priority: data.priority,
            },
        });

        await tx.referralEvent.create({
            data: {
                referralId: referral.id,
                type: ReferralEventType.CREATED,
                message: "Referral submitted.",
            },
        });

        return referral;
    });
}

export const referralService = {
    createReferral,
};