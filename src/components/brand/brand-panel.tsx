import { cn } from "@/lib/utils";

export function BrandPanel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "w-full max-w-md space-y-4 rounded-2xl border border-primary/10 bg-card p-6 shadow-lg shadow-primary/[0.04] ring-1 ring-primary/5",
        className,
      )}
    >
      {children}
    </div>
  );
}
