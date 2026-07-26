export type ReferralStatus =
    | "PENDING"
    | "PROCESSING"
    | "COMPLETED"
    | "FAILED";

export interface Referral {
    id: string;
    patientName: string;
    clinicName: string;
    serviceType: string;
    priority: string;
    status: ReferralStatus;
    createdAt: string;
    updatedAt: string;
}