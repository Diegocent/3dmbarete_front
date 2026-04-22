import { Building2, HeartHandshake, Layers, Mail, Sparkles } from "lucide-react";
import { SITE_CONTENT_MAX } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { ExploreCategories } from "@/components/features/home/explore-categories";
import { HeroBanner } from "@/components/features/home/hero-banner";
import { SectionTeaser } from "@/components/features/home/section-teaser";

export function HomePage() {
  return (
    <>
      <HeroBanner />
      <ExploreCategories />
      <section className={cn(SITE_CONTENT_MAX, "py-14")}>
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            Recorré el sitio
          </span>
          <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">Todo el ecosistema 3D, en un solo lugar</h2>
          <p className="mx-auto mt-3 max-w-2xl text-pretty text-muted-foreground">
            Fichas con galería y consejos de uso — inspirado en las mejores tiendas del rubro, con
            nuestra voz local y diseño limpio.
          </p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <SectionTeaser
            title="Productos"
            description="Impresoras, filamentos, resinas y repuestos en un solo catálogo con fichas detalladas y filtros por categoría."
            href="/productos"
            cta="Ver catálogo"
            icon={Layers}
          />
          <SectionTeaser
            title="Empresas y aliados"
            description="Emprendimientos, talleres e instituciones que trabajan con nosotros en equipos y consumibles."
            href="/empresas"
            cta="Ver empresas"
            icon={Building2}
          />
          <SectionTeaser
            title="Sobre nosotros y soporte"
            description="Quiénes somos, cómo trabajamos y asistencia técnica: calibración, mantenimiento y resolución de problemas."
            href="/sobre-nosotros"
            cta="Conocenos"
            icon={HeartHandshake}
          />
          <SectionTeaser
            title="Clientes fieles"
            description="Ofertas y artículos exclusivos con el código que entrega el dueño (90 días de vigencia)."
            href="/productos?filtro=fieles"
            cta="Acceder"
            icon={Sparkles}
          />
          <SectionTeaser
            title="Contacto"
            description="Presupuestos y soporte: tu mensaje llega al dueño y queda registrado."
            href="/contacto"
            cta="Escribinos"
            icon={Mail}
          />
        </div>
      </section>
    </>
  );
}
