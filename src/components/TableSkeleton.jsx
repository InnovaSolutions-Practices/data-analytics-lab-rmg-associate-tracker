import { Skeleton } from "@/components/ui/skeleton";

function TableSkeleton() {
  return (
    <div className="space-y-3 p-4">
      {[...Array(8)].map((_, index) => (
        <Skeleton
          key={index}
          className="h-12 w-full"
        />
      ))}
    </div>
  );
}

export default TableSkeleton;