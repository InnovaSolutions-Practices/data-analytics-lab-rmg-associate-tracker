import { Badge } from "@/components/ui/badge";

const colors = {
  Identified: "border-slate-200 bg-slate-50 text-slate-700",
  Submitted: "border-blue-200 bg-blue-50 text-blue-700",
  "Customer Eval": "border-amber-200 bg-amber-50 text-amber-700",
  "Customer eval": "border-amber-200 bg-amber-50 text-amber-700",
  "Interview scheduled": "border-violet-200 bg-violet-50 text-violet-700",
  Interview: "border-violet-200 bg-violet-50 text-violet-700",
  Selected: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Confirmed: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Closed: "border-slate-200 bg-slate-100 text-slate-600",
  Rejected: "border-red-200 bg-red-50 text-red-700",
};

function StageBadge({ stage }) {
  if (!stage || stage === "-") {
    return <span className="text-sm text-slate-400">—</span>;
  }

  return (
    <Badge
      variant="outline"
      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[stage] || "border-slate-200 bg-slate-50 text-slate-700"}`}
    >
      {stage}
    </Badge>
  );
}

export default StageBadge;
