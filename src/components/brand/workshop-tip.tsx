import type { LucideIcon } from "lucide-react";
import { Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  title?: string;
  children: React.ReactNode;
  icon?: LucideIcon;
  className?: string;
};

export function WorkshopTip({ title = "Consejo del taller", children, icon: Icon = Lightbulb, className }: Props) {
  return (
    <aside
      className={cn(
        "rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/[0.07] to-transparent p-5 sm:p-6",
        className,
      )}
    >
      <div className="flex gap-3 sm:gap-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <p className="font-semibold text-primary">{title}</p>
          <div className="mt-2 text-sm leading-relaxed text-foreground/90">{children}</div>
        </div>
      </div>
    </aside>
  );
}
