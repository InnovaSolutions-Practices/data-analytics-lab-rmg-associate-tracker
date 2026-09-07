import { Badge } from "@/components/ui/badge";

const colors = {
  Available:
    "border-emerald-200/80 bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-700 shadow-sm",
  Proposed:
    "border-violet-200/80 bg-gradient-to-r from-violet-50 to-purple-50 text-violet-700 shadow-sm",
  Inactive:
    "border-slate-200/80 bg-gradient-to-r from-slate-50 to-slate-100 text-slate-700 shadow-sm",
  "RIF Initiated":
    "border-red-200/80 bg-gradient-to-r from-red-50 to-rose-50 text-red-700 shadow-sm",
  RIF:
    "border-orange-200/80 bg-gradient-to-r from-orange-50 to-amber-50 text-orange-700 shadow-sm",
};

function StatusBadge({ status, children }) {
  const label = children ?? status;

  return (
    <Badge
      variant="outline"
      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${colors[status] || "border-slate-200 bg-slate-50 text-slate-700"}`}
    >
      {label}
    </Badge>
  );
}

export default StatusBadge;
