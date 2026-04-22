import { cn } from "@/lib/utils";

export function TopBusyBar({ show, className }: { show: boolean; className?: string }) {
  if (!show) return null;
  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-x-0 top-0 z-[9990] h-[3px] overflow-hidden bg-primary/15",
        className,
      )}
      role="progressbar"
      aria-hidden
    >
      <div className="h-full w-1/3 bg-primary shadow-[0_0_10px_hsl(var(--primary)/0.45)] animate-top-busy" />
    </div>
  );
}
