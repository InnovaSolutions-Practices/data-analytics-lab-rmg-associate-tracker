import { Button } from "@/components/ui/button";
import { FileSpreadsheet, Plus, RotateCcw } from "lucide-react";
import { useNavigate } from "react-router-dom";

function DashboardHeader({ total, totalRecords, onClearFilters, onImportClick }) {
  const navigate = useNavigate();

  return (
    <div className="hero-banner relative mb-6">
      <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-blue-100 backdrop-blur-sm">
            Bench Intelligence
          </p>

          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Associate Command Center
          </h1>

          <p className="mt-3 text-sm leading-6 text-blue-100/90 sm:text-base">
            Track bench status, skills, opportunities, and training history in one
            place. Currently monitoring{" "}
            <span className="font-bold text-white">{total}</span> of{" "}
            <span className="font-bold text-white">{totalRecords}</span> associates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="secondary"
            className="rounded-xl border-0 bg-white/15 text-white backdrop-blur-sm hover:bg-white/25"
            onClick={onClearFilters}
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset Filters
          </Button>

          <Button
            variant="secondary"
            className="group rounded-xl border border-emerald-300/30 bg-gradient-to-r from-emerald-400/20 to-teal-400/20 text-white shadow-sm backdrop-blur-sm transition hover:from-emerald-400/30 hover:to-teal-400/30 hover:shadow-md"
            onClick={onImportClick}
          >
            <FileSpreadsheet className="mr-2 h-4 w-4 transition group-hover:scale-110" />
            Import Excel
          </Button>

          <Button
            onClick={() => navigate("/add-associate")}
            className="rounded-xl bg-white font-semibold text-indigo-700 shadow-lg hover:bg-blue-50"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Associate
          </Button>
        </div>
      </div>
    </div>
  );
}

export default DashboardHeader;
