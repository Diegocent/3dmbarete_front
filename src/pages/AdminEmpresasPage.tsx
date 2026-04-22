import { useEffect, useState } from "react";
import { AdminPageHeader } from "@/components/brand/admin-page-header";
import { PartnersAdminPanel } from "@/components/admin/partners-admin-panel";
import { adminFetchPartners } from "@/lib/admin-api";
import type { PartnerCompanyRow } from "@/types/models";

export function AdminEmpresasPage() {
  const [partners, setPartners] = useState<PartnerCompanyRow[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    adminFetchPartners()
      .then(setPartners)
      .catch(() => setError(true));
  }, []);

  if (error) {
    return <p className="text-sm text-destructive">No se pudieron cargar las empresas.</p>;
  }
  if (!partners) {
    return <p className="text-sm text-muted-foreground">Cargando empresas…</p>;
  }

  return (
    <div className="space-y-8">
      <AdminPageHeader title="Empresas" description="Gestión de aliados que aparecen en la página pública." />
      <PartnersAdminPanel initialPartners={partners} />
    </div>
  );
}
