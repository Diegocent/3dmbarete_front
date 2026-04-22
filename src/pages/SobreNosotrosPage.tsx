import { Suspense } from "react";
import { Building2, Gauge, Wrench, Droplets, Video } from "lucide-react";
import { PageHero } from "@/components/brand/page-hero";
import { PageShell } from "@/components/brand/page-shell";
import { ScrollToSectionFromQuery } from "@/components/brand/scroll-to-section-from-query";
import { ServiceCard } from "@/components/brand/service-card";
import { ValuePillar } from "@/components/brand/value-pillar";
import { WorkshopTip } from "@/components/brand/workshop-tip";

export function SobreNosotrosPage() {
  return (
    <>
      <Suspense fallback={null}>
        <ScrollToSectionFromQuery />
      </Suspense>
      <PageHero
        kicker="Empresa"
        title="Sobre nosotros"
        icon={Building2}
        description="3D Mbarete acerca la impresión 3D a talleres, escuelas y emprendedores en Paraguay: equipos probados, materiales consistentes y soporte en tu idioma."
      />
      <PageShell narrow className="space-y-6">
        <ValuePillar index={1} title="Selección curada">
          Impresoras y periféricos elegidos según volumen de uso y presupuesto real, sin catálogo interminable difícil de comparar.
        </ValuePillar>
        <ValuePillar index={2} title="Stock con criterio">
          Consumibles y repuestos con orientación técnica para evitar compras equivocadas y tiempos muertos en el taller.
        </ValuePillar>
        <ValuePillar index={3} title="Acompañamiento">
          Capacitación breve en puesta en marcha y buenas prácticas de seguridad y mantenimiento desde el primer día.
        </ValuePillar>
        <WorkshopTip title="Cómo trabajamos">
          Priorizamos respuestas claras y plazos honestos. Si algo no conviene para tu caso, te lo decimos antes de cerrar una venta.
        </WorkshopTip>
      </PageShell>

      <section id="asistencia-tecnica" className="scroll-mt-28">
        <PageHero
          variant="workshop"
          kicker="Soporte"
          title="Asistencia técnica"
          icon={Wrench}
          description="Calibración, mantenimiento preventivo, diagnóstico de fallas y optimización de perfiles. Coordinamos visita o soporte remoto según el caso."
        />
        <PageShell className="space-y-10">
          <div className="grid gap-6 sm:grid-cols-2">
            <ServiceCard icon={Gauge} title="Primeros pasos">
              Nivelación, adhesión a la cama, temperaturas base y prueba de torre para dejar la máquina estable.
            </ServiceCard>
            <ServiceCard icon={Wrench} title="Mantenimiento">
              Limpieza de hotend, tensado de correas, lubricación y revisión eléctrica para alargar la vida útil.
            </ServiceCard>
            <ServiceCard icon={Droplets} title="Materiales">
              Secado de filamento, perfiles para ABS, PETG, TPU y orientación con resinas cuando aplique.
            </ServiceCard>
            <ServiceCard icon={Video} title="Remoto">
              Captura de logs, ajuste de slicer y acompañamiento por videollamada cuando la falla no exige visita.
            </ServiceCard>
          </div>
          <WorkshopTip>
            Llevá fotos del problema, marca del filamento y versión del slicer: acortamos el diagnóstico y evitamos idas y vueltas.
          </WorkshopTip>
        </PageShell>
      </section>
    </>
  );
}
