import type { Referral } from "../types/referral";

interface Props {
    referral: Referral;
}

const statusColors = {
    PENDING: "bg-gray-200 text-gray-800 dark:bg-gray-600 dark:text-gray-100",
    PROCESSING: "bg-yellow-200 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100",
    ACCEPTED: "bg-green-200 text-green-800 dark:bg-green-800 dark:text-green-100",
    REJECTED: "bg-red-200 text-red-800 dark:bg-red-800 dark:text-red-100",
    FAILED: "bg-gray-200 text-gray-800 dark:bg-gray-600 dark:text-gray-100",
};

const priorityColors = {
    ROUTINE: "bg-blue-100 text-blue-700 dark:bg-blue-800 dark:text-blue-100",
    URGENT: "bg-red-100 text-red-700 dark:bg-red-800 dark:text-red-100",
};

export default function ReferralCard({ referral }: Props) {
    return (
        <div className="rounded-lg bg-white shadow p-5 dark:bg-gray-800">
            <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-lg font-semibold dark:text-white">
                        {referral.patientName}
                    </h2>

                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        {referral.clinicName}
                    </p>
                </div>

                <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[referral.status]}`}
                >
                    {referral.status}
                </span>
            </div>

            <div className="mt-4 space-y-1 text-sm dark:text-gray-300">
                <p>
                    <strong>Service:</strong> {referral.serviceType}
                </p>

                <p>
                    <strong>Priority:</strong>{" "}
                    <span
                        className={`px-2 py-1 rounded ${priorityColors[referral.priority]}`}
                    >
                        {referral.priority}
                    </span>
                </p>
            </div>
        </div>
    );
}