import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
  className?: string;
};

export function ServiceCard({ icon: Icon, title, children, className }: Props) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-border/90 bg-card p-5 shadow-sm transition-all duration-300",
        "hover:border-primary/30 hover:shadow-md",
        className,
      )}
    >
      <div className="absolute right-0 top-0 h-24 w-24 translate-x-8 -translate-y-8 rounded-full bg-primary/[0.06] transition-transform group-hover:scale-110" aria-hidden />
      <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="h-5 w-5" aria-hidden />
      </div>
      <h2 className="relative mt-4 text-lg font-semibold tracking-tight">{title}</h2>
      <div className="relative mt-2 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </div>
  );
}
