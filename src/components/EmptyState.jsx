import { SearchX } from "lucide-react";

function EmptyState() {
  return (
    <div className="py-16 text-center">
      <SearchX className="mx-auto mb-4 h-12 w-12 text-slate-400" />

      <h3 className="text-xl font-semibold">
        No associates found
      </h3>

      <p className="mt-2 text-slate-500">
        Try changing your search or filters.
      </p>
    </div>
  );
}

export default EmptyState;