import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { SITE_CONTENT_MAX } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { fetchPublicSiteConfig } from "@/lib/site-config";
import { resolveProductImageSrc } from "@/lib/product-images";

const FALLBACK_HERO = "/images/logo-color.png";

export function HeroBanner() {
  const [heroSrc, setHeroSrc] = useState<string>(FALLBACK_HERO);
  const [heroLightboxOpen, setHeroLightboxOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void fetchPublicSiteConfig().then((cfg) => {
      if (cancelled) return;
      const url = cfg.heroImageUrl?.trim();
      setHeroSrc(url ? resolveProductImageSrc(url) : FALLBACK_HERO);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="hero-mesh grain-soft relative overflow-hidden border-b border-primary/10">
      <div className={cn(SITE_CONTENT_MAX, "relative grid gap-10 py-14 md:grid-cols-2 md:items-center md:py-20")}>
        <div>
          <p className="animate-fade-up text-xs font-semibold uppercase tracking-[0.2em] text-primary sm:text-sm">
            Impresión 3D profesional
          </p>
          <h1 className="animate-fade-up-delay-1 mt-3 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-[2.65rem] md:leading-[1.12]">
            Equipos, materiales y soporte para llevar tus{" "}
            <span className="relative whitespace-nowrap text-primary">
              ideas al plano real
              <span className="absolute -bottom-1 left-0 h-0.5 w-full rounded-full bg-primary/35" aria-hidden />
            </span>
            .
          </h1>
          <p className="animate-fade-up-delay-2 mt-5 max-w-lg text-pretty text-base leading-relaxed text-muted-foreground">
            Todo lo que necesitás sobre la impresión 3D lo encontrás aquí, para imprimir como un profesional: máquinas 3D,
            filamento, resinas, repuestos y un equipo que te acompaña en capacitación, cursos y soporte. Asistencia técnica,
            calibración y mantenimiento.
          </p>
          <div className="animate-fade-up-delay-3 mt-9 flex flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              className="shadow-md shadow-primary/20 transition-shadow hover:shadow-lg hover:shadow-primary/25"
            >
              <Link to="/productos">Ver catálogo</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-primary/25 bg-background/80 backdrop-blur">
              <Link to="/contacto">Solicitar presupuesto</Link>
            </Button>
          </div>
        </div>
        <div className="animate-fade-up-delay-2 relative mx-auto aspect-[4/3] w-full max-w-md md:max-w-none">
          <div className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-primary/20 via-transparent to-primary/10 blur-2xl" aria-hidden />
          <div className="relative h-full min-h-[220px] overflow-hidden rounded-2xl border border-primary/15 bg-card shadow-xl ring-1 ring-primary/5 md:min-h-[280px]">
            <button
              type="button"
              onClick={() => setHeroLightboxOpen(true)}
              className="group relative flex h-full min-h-[inherit] w-full cursor-zoom-in appearance-none border-0 bg-transparent p-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              aria-label="Ver imagen en pantalla completa"
            >
              <img
                src={heroSrc}
                alt="3D Mbarete"
                className="h-full w-full object-contain p-8 transition-transform duration-300 group-hover:scale-[1.02] md:p-10"
              />
              <span
                className="pointer-events-none absolute bottom-3 right-3 rounded-md bg-background/80 px-2 py-1 text-[10px] font-medium text-muted-foreground opacity-0 shadow-sm backdrop-blur transition-opacity group-hover:opacity-100 sm:text-xs"
                aria-hidden
              >
                Clic para ampliar
              </span>
            </button>
          </div>
        </div>
      </div>

      <Dialog open={heroLightboxOpen} onOpenChange={setHeroLightboxOpen}>
        <DialogContent
          className={cn(
            "left-1/2 top-1/2 z-50 flex max-h-[min(calc(100dvh-1rem),calc(100svh-1rem))] w-[min(calc(100vw-1rem),100dvw)] max-w-none translate-x-[-50%] translate-y-[-50%] flex-col gap-0 overflow-hidden border-0 bg-zinc-950/95 p-0 shadow-2xl sm:w-[min(calc(100vw-1.5rem),100dvw)]",
            "rounded-lg data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-0 data-[state=closed]:slide-out-to-top-0 data-[state=open]:slide-in-from-left-0 data-[state=open]:slide-in-from-top-0",
            "[&>button]:right-3 [&>button]:top-3 [&>button]:z-[70] [&>button]:text-zinc-100 [&>button]:hover:bg-white/15 [&>button]:hover:text-white [&>button]:ring-offset-zinc-950",
          )}
        >
          <DialogTitle className="sr-only">Imagen ampliada — 3D Mbarete</DialogTitle>
          <div className="box-border flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden px-2 pb-2 pt-11 sm:px-4 sm:pb-4 sm:pt-14">
            <img
              src={heroSrc}
              alt=""
              className="box-border h-auto max-h-[min(calc(100dvh-4.5rem),calc(100svh-4.5rem))] w-auto max-w-[min(calc(100vw-1.5rem),96dvw)] object-contain"
            />
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
