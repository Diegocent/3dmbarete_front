import type { LucideIcon } from "lucide-react";
import { SITE_CONTENT_MAX } from "@/lib/constants";
import { cn } from "@/lib/utils";

export type PageHeroVariant = "default" | "workshop" | "exclusive" | "commerce";

const variantClass: Record<PageHeroVariant, string> = {
  default:
    "bg-gradient-to-b from-primary/[0.08] via-background to-background border-b border-primary/10",
  workshop:
    "bg-gradient-to-br from-muted/90 via-background to-primary/[0.07] border-b border-primary/10",
  exclusive:
    "bg-gradient-to-b from-primary/[0.14] via-primary/[0.05] to-background border-b border-primary/20",
  commerce:
    "bg-gradient-to-r from-primary/[0.06] via-background to-primary/[0.04] border-b border-primary/10",
};

type Props = {
  kicker: string;
  title: string;
  description: string;
  icon?: LucideIcon;
  variant?: PageHeroVariant;
  className?: string;
};

export function PageHero({ kicker, title, description, icon: Icon, variant = "default", className }: Props) {
  return (
    <header className={cn("grain-soft relative", variantClass[variant], className)}>
      <div className={cn(SITE_CONTENT_MAX, "relative py-10 sm:py-12")}>
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-8">
          {Icon ? (
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
              <Icon className="h-7 w-7" aria-hidden />
            </span>
          ) : null}
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{kicker}</p>
            <h1 className="mt-2 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{title}</h1>
            <p className="mt-3 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground">{description}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
