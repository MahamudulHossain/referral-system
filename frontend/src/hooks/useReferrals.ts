import { useEffect, useMemo, useState } from "react";
import { getReferrals } from "../services/referralApi";
import type { Referral, ReferralStatus } from "../types/referral";

export function useReferrals() {
    const [referrals, setReferrals] = useState<Referral[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [clinicFilter, setClinicFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState<
        ReferralStatus | "ALL"
    >("ALL");

    useEffect(() => {
        async function load() {
            try {
                const data = await getReferrals();
                setReferrals(data);
            } catch {
                setError("Failed to load referrals.");
            } finally {
                setLoading(false);
            }
        }

        load();
    }, []);

    const clinics = useMemo(() => {
        return [
            "ALL",
            ...new Set(referrals.map((r) => r.clinicName)),
        ];
    }, [referrals]);

    const filteredReferrals = useMemo(() => {
        return referrals.filter((r) => {
            const clinicMatch =
                clinicFilter === "ALL" ||
                r.clinicName === clinicFilter;

            const statusMatch =
                statusFilter === "ALL" ||
                r.status === statusFilter;

            return clinicMatch && statusMatch;
        });
    }, [
        referrals,
        clinicFilter,
        statusFilter,
    ]);

    // Update referral
    function updateReferral(updated: Referral) {
        setReferrals((current) => {
            const index = current.findIndex(
                (r) => r.id === updated.id
            );

            if (index === -1) {
                return [updated, ...current];
            }

            const next = [...current];
            next[index] = updated;

            return next;
        });
    }

    return {
        loading,
        error,

        referrals,
        filteredReferrals,

        clinics,

        clinicFilter,
        statusFilter,

        setClinicFilter,
        setStatusFilter,

        updateReferral,
    };
}