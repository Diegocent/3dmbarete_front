import { MessageSquare } from "lucide-react";
import { PageHero } from "@/components/brand/page-hero";
import { PageShell } from "@/components/brand/page-shell";
import { ContactForm } from "@/components/features/contact/contact-form";
import { getPublicContactEmail } from "@/lib/site-contact";

export function ContactoPage() {
  const contactEmail = getPublicContactEmail();
  return (
    <>
      <PageHero
        variant="commerce"
        kicker="Canales"
        title="Contacto"
        icon={MessageSquare}
        description="Solicitá presupuesto o soporte por el formulario; la solicitud queda registrada y te respondemos a la brevedad."
      />
      <PageShell>
        <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
          <div className="space-y-4">
            {contactEmail ? (
              <p className="text-sm text-muted-foreground">
                También podés escribirnos directamente a{" "}
                <a href={`mailto:${contactEmail}`} className="font-medium text-primary underline-offset-4 hover:underline">
                  {contactEmail}
                </a>
                .
              </p>
            ) : null}
            <h2 className="text-lg font-semibold tracking-tight">Qué podés pedir</h2>
            <ul className="space-y-3 text-sm leading-relaxed text-muted-foreground">
              <li className="border-l-2 border-primary/30 pl-4">Presupuestos de equipos, consumibles o proyectos a medida.</li>
              <li className="border-l-2 border-primary/30 pl-4">Soporte técnico: calibración, fallas y optimización de perfiles.</li>
              <li className="border-l-2 border-primary/30 pl-4">Respuesta en horario comercial; incluí el mayor detalle posible en el mensaje.</li>
            </ul>
          </div>
          <ContactForm />
        </div>
      </PageShell>
    </>
  );
}
