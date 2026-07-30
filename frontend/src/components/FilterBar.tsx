import type { ReferralStatus } from "../types/referral";

interface Props {
    clinics: string[];
    clinicFilter: string;
    statusFilter: ReferralStatus | "ALL";
    onClinicChange: (value: string) => void;
    onStatusChange: (
        value: ReferralStatus | "ALL"
    ) => void;
}

export default function FilterBar({
    clinics,
    clinicFilter,
    statusFilter,
    onClinicChange,
    onStatusChange,
}: Props) {
    return (
        <div className="flex flex-wrap gap-4 mb-6">
            <select
                value={clinicFilter}
                onChange={(e) =>
                    onClinicChange(e.target.value)
                }
                className="border rounded px-3 py-2 bg-white dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600"
            >
                {clinics.map((clinic) => (
                    <option
                        key={clinic}
                        value={clinic}
                    >
                        {clinic}
                    </option>
                ))}
            </select>

            <select
                value={statusFilter}
                onChange={(e) =>
                    onStatusChange(
                        e.target.value as ReferralStatus | "ALL"
                    )
                }
                className="border rounded px-3 py-2 bg-white dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600"
            >
                <option value="ALL">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="PROCESSING">Processing</option>
                <option value="ACCEPTED">Accepted</option>
                <option value="REJECTED">Rejected</option>
                <option value="FAILED">Failed</option>
            </select>
        </div>
    );
}