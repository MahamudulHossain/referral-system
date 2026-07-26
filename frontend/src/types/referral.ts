export type ReferralStatus =
    | "PENDING"
    | "PROCESSING"
    | "ACCEPTED"
    | "REJECTED"
    | "FAILED";

export type Priority =
    | "URGENT"
    | "ROUTINE";

export interface Referral {
    id: string;
    patientName: string;
    clinicName: string;
    serviceType: string;
    priority: Priority;
    status: ReferralStatus;
    createdAt: string;
    updatedAt: string;
}