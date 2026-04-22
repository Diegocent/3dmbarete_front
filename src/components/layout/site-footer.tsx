import { Link } from "react-router-dom";
import { Instagram, Mail, MapPin, Truck } from "lucide-react";
import { cn } from "@/lib/utils";
import { SITE_CONTENT_MAX } from "@/lib/constants";
import { getPublicContactEmail } from "@/lib/site-contact";
import { SOCIAL_LINKS } from "@/lib/social-links";
import { TikTokIcon, WhatsAppBrandIcon } from "@/components/layout/brand-social-icons";

export function SiteFooter() {
  const contactEmail = getPublicContactEmail();
  return (
    <footer className="border-t border-primary/10 bg-gradient-to-b from-muted/50 to-muted/80">
      <div className={cn(SITE_CONTENT_MAX, "py-12")}>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <p className="text-lg font-bold text-primary">3D Mbarete</p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
              Impresoras 3D, materiales, repuestos y soporte técnico en Paraguay. Te ayudamos a elegir bien y a sacarle
              provecho a tu equipo.
            </p>
            <p className="mt-5 text-sm font-semibold text-foreground">Seguinos</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-border bg-background p-2.5 text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                aria-label="Instagram de 3D Mbarete"
              >
                <Instagram className="h-5 w-5" aria-hidden />
              </a>
              <a
                href={SOCIAL_LINKS.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-border bg-background p-2.5 text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                aria-label="TikTok de 3D Mbarete"
              >
                <TikTokIcon className="h-5 w-5" />
              </a>
              <a
                href={SOCIAL_LINKS.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-border bg-background p-2.5 text-muted-foreground transition-colors hover:border-[#25D366]/50 hover:text-[#25D366]"
                aria-label="WhatsApp de 3D Mbarete"
              >
                <WhatsAppBrandIcon className="h-5 w-5" />
              </a>
            </div>
          </div>
          <div>
            <span className="text-sm font-semibold text-foreground">Confianza</span>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li className="flex gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                Atención y asesoramiento local
              </li>
              <li className="flex gap-2">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                Coordinamos entrega según tu pedido
              </li>
              <li className="flex gap-2">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                {contactEmail ? (
                  <a href={`mailto:${contactEmail}`} className="transition-colors hover:text-primary">
                    {contactEmail}
                  </a>
                ) : (
                  <span>Consultas y pedidos por la web</span>
                )}
              </li>
            </ul>
          </div>
          <div>
            <span className="text-sm font-semibold text-foreground">Enlaces</span>
            <ul className="mt-4 flex flex-col gap-2 text-sm">
              <Link to="/productos" className="text-muted-foreground transition-colors hover:text-primary">
                Productos
              </Link>
              <Link to="/empresas" className="text-muted-foreground transition-colors hover:text-primary">
                Empresas
              </Link>
              <Link to="/sobre-nosotros" className="text-muted-foreground transition-colors hover:text-primary">
                Sobre nosotros
              </Link>
              <Link
                to="/sobre-nosotros?seccion=asistencia"
                className="text-muted-foreground transition-colors hover:text-primary"
              >
                Asistencia técnica
              </Link>
              <Link to="/contacto" className="text-muted-foreground transition-colors hover:text-primary">
                Contacto
              </Link>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-border/80 pt-6 text-center text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} 3D Mbarete. Todos los derechos reservados.</p>
          <p className="mt-1">
            Desarrollado por{" "}
            <a
              href="https://yvagacore.com"
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-primary"
            >
              yvagacore.com
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
