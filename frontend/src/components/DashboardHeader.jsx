import { Button } from "@/components/ui/button";
import {
  FileSpreadsheet,
  Download,
  Plus,
  RotateCcw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

function DashboardHeader({
  total,
  totalRecords,
  onClearFilters,
  onImportClick,
  onDownloadClick,
}) {
  const navigate = useNavigate();

  return (
    <div className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-blue-700 to-indigo-800 px-6 py-7 shadow-xl sm:px-8">
      {/* Decorative background */}
      <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-indigo-400/10 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-blue-400/10 blur-3xl" />

      {/* Main Content */}
      <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Header Content */}
        <div className="min-w-0">
          <div className="text-sm font-semibold uppercase tracking-wider text-blue-100">
            Bench Intelligence
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Associate Command Center
          </h1>

          <p className="mt-3 max-w-3xl text-sm leading-6 text-blue-100/90 sm:text-base">
            Track bench status, skills, opportunities, and training history
            in one place. Currently monitoring{" "}
            <span className="font-bold text-white">
              {total}
            </span>{" "}
            of{" "}
            <span className="font-bold text-white">
              {totalRecords}
            </span>{" "}
            associates.
          </p>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 flex-wrap items-center gap-3 lg:justify-end">
          {/* Reset Filters */}
          <Button
            type="button"
            variant="secondary"
            className="shrink-0 rounded-xl border-0 bg-white/15 text-white backdrop-blur-sm transition hover:bg-white/25"
            onClick={onClearFilters}
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset Filters
          </Button>

          {/* Download Excel */}
          <Button
            type="button"
            variant="secondary"
            className="group shrink-0 rounded-xl border border-blue-200/30 bg-white/15 text-white shadow-sm backdrop-blur-sm transition hover:bg-white/25 hover:shadow-md"
            onClick={onDownloadClick}
          >
            <Download className="mr-2 h-4 w-4 transition group-hover:scale-110" />
            Download Excel
          </Button>

          {/* Import Excel */}
          <Button
            type="button"
            variant="secondary"
            className="group shrink-0 rounded-xl border border-emerald-300/30 bg-gradient-to-r from-emerald-400/20 to-teal-400/20 text-white shadow-sm backdrop-blur-sm transition hover:from-emerald-400/30 hover:to-teal-400/30 hover:shadow-md"
            onClick={onImportClick}
          >
            <FileSpreadsheet className="mr-2 h-4 w-4 transition group-hover:scale-110" />
            Import Excel
          </Button>

          {/* Add Associate */}
          <Button
            type="button"
            onClick={() =>
              navigate("/add-associate")
            }
            className="shrink-0 rounded-xl bg-white font-semibold text-indigo-700 shadow-lg transition hover:bg-blue-50"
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