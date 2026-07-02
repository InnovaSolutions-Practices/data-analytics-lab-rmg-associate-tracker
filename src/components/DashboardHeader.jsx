import { Button } from "@/components/ui/button";
import { Plus, RotateCcw } from "lucide-react";
import { useNavigate } from "react-router-dom";

function DashboardHeader({
  total,
  totalRecords,
  onClearFilters,
}) {
  const navigate = useNavigate();

  return (
    <div className="mb-6 flex items-center justify-between">

      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Associates
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Showing <span className="font-semibold">{total}</span> of{" "}
          <span className="font-semibold">{totalRecords}</span> associates
        </p>
      </div>

      <div className="flex items-center gap-3">

        <Button variant="outline" onClick={onClearFilters}>
          <RotateCcw className="mr-2 h-4 w-4" />
          Reset
        </Button>

        <Button onClick={() => navigate("/add-associate")}>
          <Plus className="mr-2 h-4 w-4" />
          Add
        </Button>

      </div>
    </div>
  );
}

export default DashboardHeader;