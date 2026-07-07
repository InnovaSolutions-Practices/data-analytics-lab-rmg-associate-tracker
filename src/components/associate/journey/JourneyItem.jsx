import { Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import JourneyDot from "./JourneyDot";
import StatusBadge from "./StatusBadge";

export default function JourneyItem({ item, isLast, onEdit }) {
  return (
    <div className="relative flex gap-5">
      <div className="relative flex w-6 justify-center">
        <JourneyDot status={item.status} />

        {!isLast && (
          <div className="absolute top-5 h-[calc(100%-8px)] w-0.5 bg-gradient-to-b from-indigo-300 to-transparent" />
        )}
      </div>

      <div className="flex-1 rounded-2xl border border-slate-100 bg-gradient-to-br from-white to-slate-50/80 p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md">
        <div className="flex justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-bold text-slate-900">{item.title}</h3>

            <div className="mt-2 flex flex-wrap gap-2">
              {(item.badges ?? []).map((badge) => (
                <StatusBadge key={badge}>{badge}</StatusBadge>
              ))}
            </div>

            {item.description && (
              <p className="mt-3 text-sm leading-6 text-slate-600">
                {item.description}
              </p>
            )}
          </div>

          <div className="flex shrink-0 flex-col items-end gap-3">
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              {item.date || "No date"}
            </span>

            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-9 w-9 rounded-xl border-indigo-100 hover:bg-indigo-50"
              onClick={() => onEdit?.(item)}
            >
              <Pencil className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
