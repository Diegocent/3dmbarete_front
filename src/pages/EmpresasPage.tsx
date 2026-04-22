import { useEffect, useState } from "react";
import { Building2, ExternalLink, MapPin, Phone } from "lucide-react";
import { PageHero } from "@/components/brand/page-hero";
import { PageShell } from "@/components/brand/page-shell";
import { fetchPublishedPartners, type PartnerPublic } from "@/lib/catalog-api";
import { partnerPhoneTelHref } from "@/lib/partner-organizations";
import { resolveProductImageSrc } from "@/lib/product-images";

function PartnerImage({ src, alt }: { src: string; alt: string }) {
  const s = resolveProductImageSrc(src);
  return <img src={s} alt={alt} className="h-full w-full object-cover" />;
}

export function EmpresasPage() {
  const [partners, setPartners] = useState<PartnerPublic[]>([]);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    void fetchPublishedPartners().then((r) => {
      setPartners(r.partners);
      setLoadError(r.loadError);
    });
  }, []);

  return (
    <>
      <PageHero
        variant="commerce"
        kicker="Red"
        title="Empresas que trabajan con nosotros"
        icon={Building2}
        description="Emprendimientos, talleres, instituciones y PyMEs que confían en 3D Mbarete para equipamiento, consumibles y acompañamiento técnico."
      />
      <PageShell>
        {loadError ? (
          <p className="mt-4 rounded-xl border border-border bg-muted/30 px-6 py-10 text-center text-sm text-muted-foreground">
            No pudimos cargar el listado en este momento. Intentá recargar más tarde.
          </p>
        ) : partners.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed bg-muted/20 px-6 py-10 text-center text-sm text-muted-foreground">
            Pronto sumamos empresas y aliados a esta sección.
          </p>
        ) : (
          <ul className="mt-2 grid gap-6 sm:grid-cols-2">
            {partners.map((p) => {
              const tel = partnerPhoneTelHref(p.contactPhone ?? "");
              return (
                <li
                  key={p.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-border/90 bg-card shadow-sm transition-colors hover:border-primary/25"
                >
                  <div className="relative aspect-[16/10] w-full bg-muted">
                    <PartnerImage src={p.imageUrl} alt={`Logo o imagen de ${p.name}`} />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="text-lg font-semibold tracking-tight">{p.name}</h2>
                    {p.location ? (
                      <p className="mt-2 flex items-start gap-2 text-sm text-muted-foreground">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                        <span>{p.location}</span>
                      </p>
                    ) : null}
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{p.description}</p>
                    {p.websiteUrl ? (
                      <a
                        href={p.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
                      >
                        <ExternalLink className="h-4 w-4 shrink-0" aria-hidden />
                        Sitio web
                      </a>
                    ) : null}
                    {p.contactPhone ? (
                      tel ? (
                        <a
                          href={tel}
                          className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline"
                        >
                          <Phone className="h-4 w-4 shrink-0" aria-hidden />
                          {p.contactPhone}
                        </a>
                      ) : (
                        <p className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-foreground">
                          <Phone className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                          {p.contactPhone}
                        </p>
                      )
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </PageShell>
    </>
  );
}
