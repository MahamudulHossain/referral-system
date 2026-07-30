import FilterBar from "../components/FilterBar";
import ReferralList from "../components/ReferralList";
import { useReferrals } from "../hooks/useReferrals";
import { Link } from "react-router-dom";
import { useSocket } from "../hooks/useSocket";

const Dashboard = () => {
  const {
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
  } = useReferrals();

  useSocket(updateReferral);

  return (
    <>
      <header className="flex items-center justify-between px-8 py-4 bg-white border-b border-slate-200">
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">Dashboard</h1>
        <div className="flex items-center gap-3">
          <Link
            to="/referrals/new"
            className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            New Referral
          </Link>
        </div>
      </header>

      <div className="p-8">
        <div className="grid grid-cols-4 gap-4 mb-7">
          <StatCard label="Total Referrals" value={stats.total} color="text-slate-900" />
          <StatCard label="Pending" value={stats.pending} color="text-amber-500" />
          <StatCard label="Accepted" value={stats.accepted} color="text-emerald-500" />
          <StatCard label="Rejected" value={stats.rejected} color="text-red-500" />
        </div>

        <FilterBar
          clinics={clinics}
          clinicFilter={clinicFilter}
          statusFilter={statusFilter}
          priorityFilter={priorityFilter}
          onClinicChange={setClinicFilter}
          onStatusChange={setStatusFilter}
          onPriorityChange={setPriorityFilter}
        />

        <ReferralList referrals={filteredReferrals} />
      </div>
    </>
  );
};

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">{label}</div>
      <div className={`text-3xl font-bold tracking-tight ${color}`}>{value}</div>
    </div>
  );
}

export default Dashboard;
