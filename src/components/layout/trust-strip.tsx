import { Headphones, MapPin, Package, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { SITE_CONTENT_MAX } from "@/lib/constants";

const items = [
  { icon: Headphones, label: "Soporte técnico", sub: "Capacitación, cursos, post venta" },
  { icon: Package, label: "Todo sobre impresión 3D", sub: "Impresoras 3D, repuestos e insumos" },
  { icon: MapPin, label: "Atención en Paraguay", sub: "Asesoramiento y entregas rápidas" },
  { icon: ShieldCheck, label: "Compra tranquila", sub: "Pedidos y consultas por la web" },
];

export function TrustStrip() {
  return (
    <div className="border-b border-primary/10 bg-gradient-to-r from-primary/[0.06] via-background to-primary/[0.06]">
      <div className={cn(SITE_CONTENT_MAX, "grid grid-cols-2 gap-3 py-3 sm:grid-cols-4 sm:gap-4 sm:py-3.5")}>
        {items.map(({ icon: Icon, label, sub }) => (
          <div
            key={label}
            className="flex items-start gap-2.5 rounded-lg border border-transparent px-1 py-0.5 transition-colors hover:border-primary/15 hover:bg-background/60"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Icon className="h-4 w-4" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-semibold leading-tight text-foreground sm:text-sm">{label}</span>
              <span className="mt-0.5 block text-[11px] leading-snug text-muted-foreground sm:text-xs">{sub}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
