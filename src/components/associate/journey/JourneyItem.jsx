import { Pencil } from "lucide-react";
import JourneyDot from "./JourneyDot";
import StatusBadge from "./StatusBadge";

export default function JourneyItem({
    item,
    isLast,
    onEdit,
}) {
    return (
        <div className="relative flex gap-5">

            {/* Timeline */}
            <div className="relative flex w-6 justify-center">

                <JourneyDot status={item.status} />

                {!isLast && (
                    <div className="absolute top-4 h-full w-px bg-gray-300" />
                )}

            </div>

            {/* Card */}
            <div className="flex-1 rounded-xl border bg-white p-4 transition hover:shadow-md">

                <div className="flex justify-between">

                    <div>

                        <h3 className="font-semibold">
                            {item.title}
                        </h3>

                        <div className="mt-2 flex flex-wrap gap-2">

                            {(item.badges ?? []).map((badge) => (
                                <StatusBadge key={badge}>
                                    {badge}
                                </StatusBadge>
                            ))}

                        </div>

                        <p className="mt-3 text-sm text-gray-600 leading-6">
                            {item.description}
                        </p>

                    </div>

                    <div className="flex flex-col items-end gap-3">

                        <span className="text-sm text-gray-500">
                            {item.date}
                        </span>

                        <button
                            onClick={() => onEdit?.(item)}
                            className="rounded-lg border p-2 transition hover:bg-gray-100"
                        >
                            <Pencil size={16} />
                        </button>

                    </div>

                </div>

            </div>

        </div>
    );
}