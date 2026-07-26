import { Link } from "react-router-dom";
import ReferralForm from "../components/ReferralForm.tsx";

export default function NewReferral() {
    return (
        <div className="min-h-screen bg-gray-100">
            <div className="mx-auto max-w-3xl p-6">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            Create Referral
                        </h1>

                        <p className="mt-1 text-sm text-gray-600">
                            Submit a new patient referral for eligibility
                            processing.
                        </p>
                    </div>

                    <Link
                        to="/"
                        className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                    >
                        ← Back to Dashboard
                    </Link>
                </div>

                <div className="rounded-xl bg-white p-8 shadow">
                    <ReferralForm />
                </div>
            </div>
        </div>
    );
}