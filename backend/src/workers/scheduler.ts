import {
    Prisma,
    ReferralPriority,
    Referral,
    ReferralStatus,
} from "@prisma/client";

export class Scheduler {
    private urgentCounter = 0;
    private lastRoutineClinic: string | null = null;

    async getNextReferral(tx: Prisma.TransactionClient): Promise<Referral | null> {
        // After 3 urgent referrals, try one routine referral
        if (this.urgentCounter >= 3) {
            const routine = await this.getRoutineReferral(tx);

            if (routine) {
                this.urgentCounter = 0;
                this.lastRoutineClinic = routine.clinicName;
                return routine;
            }

            // No routine referral available, continue with urgent
            this.urgentCounter = 0;
        }

        const urgent = await tx.referral.findFirst({
            where: {
                status: ReferralStatus.PENDING,
                priority: ReferralPriority.URGENT,
            },
            orderBy: {
                createdAt: "asc",
            },
        });

        if (urgent) {
            this.urgentCounter++;
            return urgent;
        }

        const routine = await this.getRoutineReferral(tx);

        if (routine) {
            this.lastRoutineClinic = routine.clinicName;
        }

        return routine;
    }

    private async getRoutineReferral(
        tx: Prisma.TransactionClient
    ): Promise<Referral | null> {

        if (this.lastRoutineClinic) {
            const referral = await tx.referral.findFirst({
                where: {
                    status: ReferralStatus.PENDING,
                    priority: ReferralPriority.ROUTINE,
                    clinicName: {
                        not: this.lastRoutineClinic,
                    },
                },
                orderBy: {
                    createdAt: "asc",
                },
            });

            if (referral) {
                return referral;
            }
        }

        return tx.referral.findFirst({
            where: {
                status: ReferralStatus.PENDING,
                priority: ReferralPriority.ROUTINE,
            },
            orderBy: {
                createdAt: "asc",
            },
        });
    }
}

export const scheduler = new Scheduler();