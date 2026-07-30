import { useEffect, useMemo, useState } from "react";
import { getReferrals } from "../services/referralApi";
import type { Referral, ReferralStatus, Priority } from "../types/referral";

export function useReferrals() {
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [clinicFilter, setClinicFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<ReferralStatus | "ALL">("ALL");
  const [priorityFilter, setPriorityFilter] = useState<Priority | "ALL">("ALL");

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

  const stats = useMemo(() => {
    return {
      total: referrals.length,
      pending: referrals.filter((r) => r.status === "PENDING").length,
      accepted: referrals.filter((r) => r.status === "ACCEPTED").length,
      rejected: referrals.filter((r) => r.status === "REJECTED").length,
    };
  }, [referrals]);

  const filteredReferrals = useMemo(() => {
    return referrals.filter((r) => {
      const clinicMatch = clinicFilter === "ALL" || r.clinicName === clinicFilter;
      const statusMatch = statusFilter === "ALL" || r.status === statusFilter;
      const priorityMatch = priorityFilter === "ALL" || r.priority === priorityFilter;
      return clinicMatch && statusMatch && priorityMatch;
    });
  }, [referrals, clinicFilter, statusFilter, priorityFilter]);

  function updateReferral(updated: Referral) {
    setReferrals((current) => {
      const index = current.findIndex((r) => r.id === updated.id);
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
    stats,
    clinics,
    clinicFilter,
    statusFilter,
    priorityFilter,
    setClinicFilter,
    setStatusFilter,
    setPriorityFilter,
    updateReferral,
  };
}
