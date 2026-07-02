import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

function FormHeader() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-4 rounded-xl border bg-white p-6 shadow-sm md:flex-row md:items-start md:justify-between">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Add Associate
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Fill in the details below to add a new associate to the tracker.
        </p>
      </div>

      <div className="flex gap-3">
        <Button
          variant="outline"
          onClick={() => navigate("/")}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}

export default FormHeader;