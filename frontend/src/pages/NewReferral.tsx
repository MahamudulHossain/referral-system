import { Link } from "react-router-dom";
import ReferralForm from "../components/ReferralForm.tsx";

export default function NewReferral() {
  return (
    <>
      <header className="flex items-center justify-between px-8 py-4 bg-white border-b border-slate-200">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">Create Referral</h1>
          <p className="text-sm text-slate-500 mt-0.5">Submit a new patient referral for eligibility processing.</p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          &larr; Back to Dashboard
        </Link>
      </header>
      <div className="p-8 max-w-3xl">
        <div className="bg-white rounded-xl border border-slate-200 p-8">
          <ReferralForm />
        </div>
      </div>
    </>
  );
}
