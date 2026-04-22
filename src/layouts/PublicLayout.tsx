import { Outlet } from "react-router-dom";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { TrustStrip } from "@/components/layout/trust-strip";
import { WhatsAppFloatButton } from "@/components/layout/whatsapp-float";

export function PublicLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <TrustStrip />
      <main className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
      <WhatsAppFloatButton />
    </div>
  );
}
