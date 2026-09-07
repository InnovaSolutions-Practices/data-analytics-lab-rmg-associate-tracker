import { Badge } from "@/components/ui/badge";

const colors = {
  "Customer Evaluation": "border-amber-200 bg-amber-50 text-amber-700",
  Selected: "border-emerald-200 bg-emerald-50 text-emerald-700",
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
