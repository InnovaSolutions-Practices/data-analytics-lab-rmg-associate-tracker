import { Skeleton } from "@/components/ui/skeleton";

function TableSkeleton() {
  return (
    <div className="space-y-3 py-2">
      <Skeleton className="h-10 w-full rounded-xl" />
      {[...Array(7)].map((_, index) => (
        <Skeleton key={index} className="h-12 w-full rounded-lg" />
      ))}
    </div>
  );
}

export default TableSkeleton;
