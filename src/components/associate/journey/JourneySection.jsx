import { Plus } from "lucide-react";
import JourneyItem from "./JourneyItem";
export default function JourneySection({
    title,
    items,
    onAdd,
    onEdit,
}) {
    return (
        <div className="rounded-xl border bg-white shadow-sm">

            <div className="flex items-center justify-between border-b p-5">
                <h2 className="text-lg font-semibold">{title}</h2>

                <button
                    onClick={onAdd}
                    className="flex items-center gap-2 rounded-lg border px-4 py-2 transition hover:bg-gray-50"
                >
                    <Plus size={16} />
                    Add
                </button>
            </div>

            <div className="p-6">

                {items.length === 0 ? (
                    <div className="rounded-lg border border-dashed py-10 text-center text-gray-500">
                        No records found.
                    </div>
                ) : (
                    <div className="space-y-6">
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