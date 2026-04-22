import { SOCIAL_LINKS } from "@/lib/social-links";
import { WhatsAppBrandIcon } from "@/components/layout/brand-social-icons";
import { cn } from "@/lib/utils";

export function WhatsAppFloatButton() {
  return (
    <a
      href={SOCIAL_LINKS.whatsapp}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        "bg-[#25D366] hover:bg-[#20bd5a]",
      )}
      aria-label="Contáctanos por WhatsApp"
    >
      <WhatsAppBrandIcon className="h-6 w-6 shrink-0 text-white" />
      <span>Contáctanos</span>
    </a>
  );
}
