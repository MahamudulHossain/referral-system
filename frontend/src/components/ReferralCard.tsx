import type { Referral } from "../types/referral";

const avatarColors = [
  "bg-indigo-500", "bg-amber-500", "bg-emerald-500", "bg-red-500",
  "bg-violet-500", "bg-cyan-500", "bg-pink-500", "bg-orange-500",
];

function getInitials(name: string) {
  return name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}

function getAvatarColor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  return avatarColors[Math.abs(h) % avatarColors.length];
}

const statusConfig: Record<string, { label: string; dot: string; bg: string; text: string }> = {
  PENDING:    { label: "Pending",    dot: "bg-amber-500", bg: "bg-amber-50",  text: "text-amber-800" },
  PROCESSING: { label: "Processing", dot: "bg-blue-500",  bg: "bg-blue-50",   text: "text-blue-800" },
  ACCEPTED:   { label: "Accepted",   dot: "bg-emerald-500", bg: "bg-emerald-50", text: "text-emerald-800" },
  REJECTED:   { label: "Rejected",   dot: "bg-red-500",   bg: "bg-red-50",    text: "text-red-800" },
  FAILED:     { label: "Failed",     dot: "bg-slate-400", bg: "bg-slate-100", text: "text-slate-600" },
};

interface Props {
  referral: Referral;
}

export default function ReferralRow({ referral }: Props) {
  const sc = statusConfig[referral.status];
  const isUrgent = referral.priority === "URGENT";
  const timeAgo = getTimeAgo(referral.createdAt);

  return (
    <tr className="hover:bg-slate-50 transition-colors">
      <td className="py-3.5 px-4">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${getAvatarColor(referral.patientName)}`}>
            {getInitials(referral.patientName)}
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-900">{referral.patientName}</div>
            <div className="text-xs text-slate-400">{referral.id.slice(0, 8)}</div>
          </div>
        </div>
      </td>
      <td className="py-3.5 px-4 text-sm text-slate-700">{referral.clinicName}</td>
      <td className="py-3.5 px-4 text-sm text-slate-700">{referral.serviceType}</td>
      <td className="py-3.5 px-4">
        <span className={`text-[11px] font-bold uppercase tracking-wide px-2 py-1 rounded ${isUrgent ? "bg-red-50 text-red-600" : "bg-slate-100 text-slate-600"}`}>
          {referral.priority}
        </span>
      </td>
      <td className="py-3.5 px-4">
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${sc.bg} ${sc.text}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
          {sc.label}
        </span>
      </td>
      <td className="py-3.5 px-4">
        <Timeline status={referral.status} />
      </td>
      <td className="py-3.5 px-4 text-xs text-slate-400 whitespace-nowrap">{timeAgo}</td>
    </tr>
  );
}

function Timeline({ status }: { status: string }) {
  const done = status === "ACCEPTED" || status === "REJECTED";
  const processing = status === "PROCESSING";

  return (
    <div className="flex items-center gap-0.5">
      <span className={`w-2 h-2 rounded-full border-2 ${done || processing ? "bg-blue-500 border-blue-500" : "bg-slate-200 border-slate-300"}`} />
      {done || processing ? <span className="w-3 h-0.5 bg-blue-200" /> : <span className="w-3 h-0.5 bg-slate-200" />}
      <span className={`w-2 h-2 rounded-full border-2 ${done ? "bg-emerald-500 border-emerald-500" : processing ? "bg-blue-200 border-blue-200" : "bg-slate-200 border-slate-300"}`} />
    </div>
  );
}

function getTimeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}
