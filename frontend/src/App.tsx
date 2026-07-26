import FilterBar from "./components/FilterBar";
import ReferralList from "./components/ReferralList";
import { useReferrals } from "./hooks/useReferrals";
import { useSocket } from "./hooks/useSocket";

function App() {
  const {
    loading,
    error,

    filteredReferrals,

    clinics,

    clinicFilter,
    statusFilter,

    setClinicFilter,
    setStatusFilter,

    updateReferral,
  } = useReferrals();

  useSocket(updateReferral);

  if (loading)
    return (
      <div className="p-8 text-center">
        Loading referrals...
      </div>
    );

  if (error)
    return (
      <div className="p-8 text-center text-red-600">
        {error}
      </div>
    );

  return (
    <main className="min-h-screen bg-slate-100 p-8">
      <h1 className="text-3xl font-bold mb-6">
        Referral Dashboard
      </h1>

      <FilterBar
        clinics={clinics}
        clinicFilter={clinicFilter}
        statusFilter={statusFilter}
        onClinicChange={setClinicFilter}
        onStatusChange={setStatusFilter}
      />

      <ReferralList
        referrals={filteredReferrals}
      />
    </main>
  );
}

export default App;