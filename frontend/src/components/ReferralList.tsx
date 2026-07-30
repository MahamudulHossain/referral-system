import type { Referral } from "../types/referral";
import ReferralRow from "./ReferralCard";

interface Props {
  referrals: Referral[];
}

export default function ReferralList({ referrals }: Props) {
  if (referrals.length === 0) {
    return (
      <div className="text-center py-16 text-slate-400 bg-white rounded-xl border border-slate-200">
        <svg className="w-12 h-12 mx-auto mb-3 opacity-40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        <p className="text-sm">No referrals found.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-slate-50 text-left">
            <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Patient</th>
            <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Clinic</th>
            <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Service</th>
            <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Priority</th>
            <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Status</th>
            <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Timeline</th>
            <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Submitted</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {referrals.map((referral) => (
            <ReferralRow key={referral.id} referral={referral} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
