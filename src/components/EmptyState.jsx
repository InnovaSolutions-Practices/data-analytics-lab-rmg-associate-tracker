import { FileSpreadsheet, SearchX, UserPlus } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";

function EmptyState({ onImportClick }) {
  const navigate = useNavigate();

  return (
    <div className="relative overflow-hidden rounded-3xl border border-dashed border-indigo-200 bg-gradient-to-br from-indigo-50/80 via-white to-blue-50/50 px-6 py-20 text-center">
      <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-blue-200/30 blur-3xl" />
      <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-violet-200/30 blur-3xl" />

      <div className="relative mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-xl shadow-indigo-500/30">
        <SearchX className="h-9 w-9" />
      </div>

      <h3 className="relative text-2xl font-bold text-slate-900">
        No associates found
      </h3>

      <p className="relative mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
        The bench list is empty or your filters did not match any records. Add
        one associate manually or import a spreadsheet to get started quickly.
      </p>

      <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
        {onImportClick && (
          <Button
            variant="outline"
            className="rounded-xl border-indigo-200 bg-white/80 px-6 text-indigo-700 hover:bg-indigo-50"
            onClick={onImportClick}
          >
            <FileSpreadsheet className="mr-2 h-4 w-4" />
            Import Excel
          </Button>
        )}

        <Button
          className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 shadow-lg shadow-indigo-500/30 hover:from-blue-700 hover:to-indigo-700"
          onClick={() => navigate("/add-associate")}
        >
          <UserPlus className="mr-2 h-4 w-4" />
          Add Associate
        </Button>
      </div>
    </div>
  );
}

export default EmptyState;
