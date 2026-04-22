import { Skeleton } from "@/components/ui/skeleton";

type Props = {
  filterCount?: number;
  columns?: number;
  rows?: number;
  showAction?: boolean;
};

export function AdminTableSkeleton({ filterCount = 2, columns = 5, rows = 10, showAction = false }: Props) {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border bg-card p-4 shadow-sm">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[200px] space-y-1.5">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-10 w-full" />
          </div>
          {Array.from({ length: filterCount }).map((_, i) => (
            <div key={i} className="space-y-1.5">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-10 w-[170px]" />
            </div>
          ))}
          {showAction && <Skeleton className="ml-auto h-10 w-[150px]" />}
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="flex gap-4 border-b bg-muted/50 p-3">
          {Array.from({ length: columns }).map((_, i) => (
            <Skeleton key={i} className="h-4 flex-1" />
          ))}
        </div>
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="flex items-center gap-4 border-b p-3 last:border-0">
            {Array.from({ length: columns }).map((_, c) => (
              <Skeleton key={c} className="h-4 flex-1" style={{ maxWidth: c === 0 ? "80px" : undefined }} />
            ))}
          </div>
        ))}
        <div className="flex items-center justify-between border-t px-3 py-3">
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-[70px]" />
          </div>
          <div className="flex items-center gap-3">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-8 w-24" />
          </div>
        </div>
      </div>
    </div>
  );
}
