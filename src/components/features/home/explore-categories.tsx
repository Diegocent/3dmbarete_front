import { Link } from "react-router-dom";
import { Boxes, Cpu, Layers, Sparkles, Wrench } from "lucide-react";
import { SITE_CONTENT_MAX } from "@/lib/constants";

const tiles = [
  {
    href: "/productos?categoria=MAQUINA",
    label: "Impresoras",
    sub: "FDM y de resinas",
    icon: Cpu,
    hash: "",
  },
  {
    href: "/productos",
    label: "Materiales",
    sub: "Filamentos y resinas",
    icon: Layers,
    hash: "#materiales",
  },
  {
    href: "/productos",
    label: "Repuestos y accesorios",
    sub: "Partes, boquillas, termistor, consumibles",
    icon: Boxes,
    hash: "#repuestos",
  },
  {
    href: "/sobre-nosotros?seccion=asistencia",
    label: "Soporte",
    sub: "Asistencia técnica, capacitación, calibración",
    icon: Wrench,
    hash: "",
  },
  {
    href: "/productos?filtro=fieles",
    label: "Beneficios exclusivos de fidelidad",
    sub: "Soporte, repuestos, accesorios y consumibles especiales, grupo privado, descuentos, sorteos y regalos.",
    icon: Sparkles,
    hash: "",
  },
] as const;

export function ExploreCategories() {
  return (
    <section className="border-b border-border/80 bg-muted/30 py-10 sm:py-12">
      <div className={SITE_CONTENT_MAX}>
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">Explorá por categoría</h2>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              Accesos rápidos al catálogo, como en una tienda especializada — sin perder la claridad.
            </p>
          </div>
        </div>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {tiles.map(({ href, label, sub, icon: Icon, hash }) => (
            <li key={label}>
              <Link
                to={`${href}${hash ?? ""}`}
                className="group flex h-full min-h-[5.5rem] items-start gap-3 rounded-xl border border-border/90 bg-card p-4 shadow-sm transition-all duration-300 hover:border-primary/30 hover:shadow-md xl:min-h-0 xl:items-center xl:gap-4"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-inner shadow-black/10">
                  <Icon className="h-6 w-6" aria-hidden />
                </span>
                <span className="min-w-0 flex-1 text-left">
                  <span className="block font-semibold text-foreground group-hover:text-primary">{label}</span>
                  <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">{sub}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
