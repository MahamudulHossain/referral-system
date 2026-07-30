import { Link } from "react-router-dom";
import ThemeToggle from "../components/ThemeToggle.tsx";
import ReferralForm from "../components/ReferralForm.tsx";

export default function NewReferral() {
    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
            <div className="mx-auto max-w-3xl p-6">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                            Create Referral
                        </h1>

                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            Submit a new patient referral for eligibility
                            processing.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <ThemeToggle />

                        <Link
                            to="/"
                            className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                        >
                            ← Back to Dashboard
                        </Link>
                    </div>
                </div>

                <div className="rounded-xl bg-white p-8 shadow dark:bg-gray-800">
                    <ReferralForm />
                </div>
            </div>
        </div>
    );
}