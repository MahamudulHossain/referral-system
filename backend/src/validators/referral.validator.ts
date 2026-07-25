import { ReferralPriority } from "@prisma/client";
import { z } from "zod";

export const createReferralSchema = z.object({
    patientName: z
        .string()
        .trim()
        .min(1, "Patient name is required"),

    clinicName: z
        .string()
        .trim()
        .min(1, "Clinic name is required"),

    serviceType: z
        .string()
        .trim()
        .min(1, "Service type is required"),

    priority: z.enum(ReferralPriority),
});
export type CreateReferralInput = z.infer<typeof createReferralSchema>;