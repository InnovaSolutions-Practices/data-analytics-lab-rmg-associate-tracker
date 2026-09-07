import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import JourneyItem from "./JourneyItem";

export default function JourneySection({ title, items, onAdd, onEdit }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-white/70 bg-white shadow-[0_12px_40px_-16px_rgba(30,64,175,0.2)]">
      <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-slate-50 to-indigo-50/40 px-6 py-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-indigo-600">
            History
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">{title}</h2>
          <p className="mt-1 text-sm text-slate-500">
            {items.length} record{items.length === 1 ? "" : "s"}
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          className="rounded-xl border-indigo-200 bg-white hover:bg-indigo-50"
          onClick={onAdd}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add
        </Button>
      </div>

      <div className="p-6">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-indigo-200 bg-indigo-50/30 py-14 text-center">
            <p className="text-sm font-semibold text-slate-700">No records yet</p>
            <p className="mt-1 text-sm text-slate-500">
              Add the first entry to start tracking history.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {items.map((item, index) => (
              <JourneyItem
                key={item.id}
                item={item}
                isLast={index === items.length - 1}
                onEdit={onEdit}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
