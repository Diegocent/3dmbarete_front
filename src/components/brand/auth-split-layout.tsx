import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

type Mode = "account" | "admin";

type Props = {
  mode?: Mode;
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  asideFooter?: ReactNode;
};

export function AuthSplitLayout({ mode = "account", eyebrow, title, subtitle, children, asideFooter }: Props) {
  const isAdmin = mode === "admin";

  return (
    <div
      className={cn(
        "flex flex-col lg:flex-row",
        isAdmin ? "min-h-dvh" : "min-h-[calc(100dvh-7rem)] md:min-h-[calc(100dvh-8.5rem)]",
      )}
    >
      <div
        className={cn(
          "relative flex flex-1 flex-col justify-center px-6 py-12 lg:px-12 lg:py-16",
          isAdmin
            ? "bg-zinc-900 text-zinc-100"
            : "hero-mesh grain-soft border-b border-primary/10 lg:border-b-0 lg:border-r",
        )}
      >
        {!isAdmin ? <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.04] to-transparent" aria-hidden /> : null}
        <div className="relative mx-auto max-w-md lg:mx-0">
          {!isAdmin ? (
            <Link to="/" className="relative mb-8 block h-10 w-36">
              <img src="/images/logo-color.png" alt="3D Mbarete" className="h-full w-full object-contain object-left" />
            </Link>
          ) : (
            <p className="mb-2 font-mono text-[10px] font-medium uppercase tracking-[0.25em] text-primary">Sistema</p>
          )}
          <p className={cn("text-xs font-semibold uppercase tracking-[0.2em]", isAdmin ? "text-primary" : "text-primary")}>
            {eyebrow}
          </p>
          <h1 className={cn("mt-3 text-3xl font-bold tracking-tight lg:text-4xl", isAdmin && "text-white")}>{title}</h1>
          <p className={cn("mt-3 max-w-sm text-sm leading-relaxed", isAdmin ? "text-zinc-400" : "text-muted-foreground")}>
            {subtitle}
          </p>
          {isAdmin ? <div className="mt-8 h-px w-16 bg-primary/80" aria-hidden /> : null}
          {!isAdmin && asideFooter ? <div className="mt-8 text-xs text-muted-foreground">{asideFooter}</div> : null}
        </div>
      </div>
      <div className="flex flex-1 items-center justify-center bg-muted/20 px-4 py-10 sm:px-6 lg:py-16">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
