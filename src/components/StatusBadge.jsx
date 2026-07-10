import { Badge } from "@/components/ui/badge";

const colors = {
  Available: "border-emerald-200/80 bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-700 shadow-sm",
  Allocated: "border-blue-200/80 bg-gradient-to-r from-blue-50 to-cyan-50 text-blue-700 shadow-sm",
  Proposed: "border-violet-200/80 bg-gradient-to-r from-violet-50 to-purple-50 text-violet-700 shadow-sm",
  Inactive: "border-slate-200/80 bg-gradient-to-r from-slate-50 to-slate-100 text-slate-700 shadow-sm",
  "RIF Initiated": "border-red-200/80 bg-gradient-to-r from-red-50 to-rose-50 text-red-700 shadow-sm",
  RIF: "border-red-200/80 bg-gradient-to-r from-red-50 to-rose-50 text-red-700 shadow-sm",
  "On Leave": "border-amber-200/80 bg-gradient-to-r from-amber-50 to-orange-50 text-amber-700 shadow-sm",
  Shadow: "border-violet-200/80 bg-gradient-to-r from-violet-50 to-purple-50 text-violet-700 shadow-sm",
  Bench: "border-slate-200/80 bg-gradient-to-r from-slate-50 to-slate-100 text-slate-700 shadow-sm",
  Training: "border-cyan-200/80 bg-gradient-to-r from-cyan-50 to-sky-50 text-cyan-700 shadow-sm",
  Notice: "border-orange-200/80 bg-gradient-to-r from-orange-50 to-amber-50 text-orange-700 shadow-sm",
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
