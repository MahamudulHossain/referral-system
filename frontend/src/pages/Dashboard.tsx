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
        <main className="relative min-h-screen bg-slate-100 p-8 dark:bg-gray-900">
            {/* framing hairlines */}
            <div className="sk-ink sk-draw-v pointer-events-none absolute inset-y-24 left-12 hidden w-px lg:block" style={{ "--sk-draw-delay": "0.3s" } as React.CSSProperties} aria-hidden="true" />
            <div className="sk-ink sk-draw-h pointer-events-none absolute top-24 left-12 hidden h-px w-10 lg:block" style={{ "--sk-draw-delay": "1.1s" } as React.CSSProperties} aria-hidden="true" />
            <div className="sk-ink sk-draw-h pointer-events-none absolute bottom-24 left-12 hidden h-px w-10 lg:block" style={{ "--sk-draw-delay": "1.2s" } as React.CSSProperties} aria-hidden="true" />

            <div className="sk-ink sk-draw-v pointer-events-none absolute inset-y-24 right-12 hidden w-px lg:block" style={{ "--sk-draw-delay": "0.5s" } as React.CSSProperties} aria-hidden="true" />
            <div className="sk-ink sk-draw-h pointer-events-none absolute top-24 right-12 hidden h-px w-10 lg:block" style={{ "--sk-draw-delay": "1.3s" } as React.CSSProperties} aria-hidden="true" />
            <div className="sk-ink sk-draw-h pointer-events-none absolute bottom-24 right-12 hidden h-px w-10 lg:block" style={{ "--sk-draw-delay": "1.4s" } as React.CSSProperties} aria-hidden="true" />

            <div className="flex mb-8 items-center">
                <h1 className="text-3xl font-bold dark:text-white">
                    Referral Dashboard
                </h1>
                <div className="ml-auto flex items-center gap-3">
                    <ThemeToggle />
                    <Link
                        to="/referrals/new"
                        className="sk-box rounded-lg bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 inline-block"
                    >
                        New Referral
                    </Link>
                </div>
            </div>

            <div className="sk-box rounded-xl bg-white p-6 shadow-sm mb-8 dark:bg-gray-800">
                <FilterBar
                    clinics={clinics}
                    clinicFilter={clinicFilter}
                    statusFilter={statusFilter}
                    onClinicChange={setClinicFilter}
                    onStatusChange={setStatusFilter}
                />
            </div>

            <ReferralList
                referrals={filteredReferrals}
            />

        </main>
    )
}

export default Dashboard