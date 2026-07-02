import { Badge } from "@/components/ui/badge";

function StatusBadge({ status }) {
  const colors = {
    Available: "bg-green-100 text-green-700",
    RIF: "bg-red-100 text-red-700",
    Allocated: "bg-blue-100 text-blue-700",
  };

  return (
    <Badge className={colors[status]}>
      {status}
    </Badge>
  );
}

export default StatusBadge;