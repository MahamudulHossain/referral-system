import api from "../api/axios";
import type { Priority, Referral } from "../types/referral";

export interface CreateReferralRequest {
    patientName: string;
    clinicName: string;
    serviceType: string;
    priority: Priority;
}

export async function getReferrals(): Promise<Referral[]> {
    const { data } = await api.get("/referrals");

    // Adjust this depending on your API response shape.
    return data.data ?? data;
}

export async function createReferral(
    payload: CreateReferralRequest
): Promise<Referral> {
    const { data } = await api.post("/referrals", payload);

    return data.data ?? data;
}