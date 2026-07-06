import { Badge } from "@/components/ui/badge";

const colors = {
  Identified: "bg-slate-100 text-slate-700",
  Submitted: "bg-blue-100 text-blue-700",
  "Customer Eval": "bg-yellow-100 text-yellow-700",
  Interview: "bg-purple-100 text-purple-700",
  Selected: "bg-green-100 text-green-700",
};

function StageBadge({ stage }) {
  return (
    <Badge className={colors[stage] || "bg-gray-100"}>
      {stage}
    </Badge>
  );
}

export default StageBadge;