import FilterBar from "../components/FilterBar";
import ReferralList from "../components/ReferralList";
import ThemeToggle from "../components/ThemeToggle";
import { useReferrals } from "../hooks/useReferrals";
import { Link } from "react-router-dom";
import { useSocket } from "../hooks/useSocket";

const Dashboard = () => {
    const {
        filteredReferrals,

        clinics,

        clinicFilter,
        statusFilter,

        setClinicFilter,
        setStatusFilter,

        updateReferral,

    } = useReferrals();

    useSocket(updateReferral);
    return (
        <main className="min-h-screen bg-slate-100 p-8 dark:bg-gray-900">
            <div className="flex mb-6 items-center">
                <h1 className="text-3xl font-bold dark:text-white">
                    Referral Dashboard
                </h1>
                <div className="ml-auto flex items-center gap-3">
                    <ThemeToggle />
                    <Link
                        to="/referrals/new"
                        className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
                    >
                        New Referral
                    </Link>
                </div>
            </div>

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
    )
}

export default Dashboard