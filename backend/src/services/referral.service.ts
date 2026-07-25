import prisma from "../lib/prisma";
import { CreateReferralInput } from "../validators/referral.validator";
import { ReferralEventType } from "@prisma/client";
import { AppError } from "../utils/appError";
async function createReferral(data: CreateReferralInput) {
    return prisma.$transaction(async (tx) => {

        const referral = await tx.referral.create({
            data: {
                patientName: data.patientName,
                clinicName: data.clinicName,
                serviceType: data.serviceType,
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

async function getReferralById(id: string) {
    const referral = await prisma.referral.findUnique({
        where: { id },
        include: {
            history: {
                orderBy: {
                    createdAt: "desc",
                },
            },
        },
    });

    if (!referral) {
        throw new AppError("Referral not found", 404);
    }

    return referral;
}

async function getReferrals(
    page = 1,
    limit = 20
) {
    const referrals = prisma.referral.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: {
            createdAt: "desc",
        },
    });
    if (!referrals) {
        throw new AppError("Referral not found", 404);
    }

    return referrals;
}

export const referralService = {
    createReferral,
    getReferralById,
    getReferrals,
};