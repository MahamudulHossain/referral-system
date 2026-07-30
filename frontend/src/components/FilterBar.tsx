import type { ReferralStatus, Priority } from "../types/referral";

interface Props {
  clinics: string[];
  clinicFilter: string;
  statusFilter: ReferralStatus | "ALL";
  priorityFilter: Priority | "ALL";
  onClinicChange: (value: string) => void;
  onStatusChange: (value: ReferralStatus | "ALL") => void;
  onPriorityChange: (value: Priority | "ALL") => void;
}

export default function FilterBar({
  clinics,
  clinicFilter,
  statusFilter,
  priorityFilter,
  onClinicChange,
  onStatusChange,
  onPriorityChange,
}: Props) {
  return (
    <div className="flex flex-wrap gap-2.5 mb-5">
      <select
        value={clinicFilter}
        onChange={(e) => onClinicChange(e.target.value)}
        className="px-3 py-2 pr-8 border border-slate-200 rounded-lg text-sm bg-white text-slate-700 appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2212%22%20height%3D%2212%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2364748b%22%20stroke-width%3D%222%22%3E%3Cpath%20d%3D%22M6%209l6%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_8px_center]"
      >
        {clinics.map((clinic) => (
          <option key={clinic} value={clinic}>
            {clinic === "ALL" ? "All Clinics" : clinic}
          </option>
        ))}
      </select>

      <select
        value={statusFilter}
        onChange={(e) => onStatusChange(e.target.value as ReferralStatus | "ALL")}
        className="px-3 py-2 pr-8 border border-slate-200 rounded-lg text-sm bg-white text-slate-700 appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2212%22%20height%3D%2212%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2364748b%22%20stroke-width%3D%222%22%3E%3Cpath%20d%3D%22M6%209l6%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_8px_center]"
      >
        <option value="ALL">All Statuses</option>
        <option value="PENDING">Pending</option>
        <option value="PROCESSING">Processing</option>
        <option value="ACCEPTED">Accepted</option>
        <option value="REJECTED">Rejected</option>
        <option value="FAILED">Failed</option>
      </select>

      <select
        value={priorityFilter}
        onChange={(e) => onPriorityChange(e.target.value as Priority | "ALL")}
        className="px-3 py-2 pr-8 border border-slate-200 rounded-lg text-sm bg-white text-slate-700 appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2212%22%20height%3D%2212%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2364748b%22%20stroke-width%3D%222%22%3E%3Cpath%20d%3D%22M6%209l6%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_8px_center]"
      >
        <option value="ALL">All Priorities</option>
        <option value="URGENT">Urgent</option>
        <option value="ROUTINE">Routine</option>
      </select>
    </div>
  );
}
