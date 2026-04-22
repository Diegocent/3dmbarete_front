import { useEffect, useState } from "react";
import { AdminPageHeader } from "@/components/brand/admin-page-header";
import { LoyaltyCodesPanel } from "@/components/admin/loyalty-codes-panel";
import { adminFetchLoyaltyCodes } from "@/lib/admin-api";
import type { LoyaltyCodeRow } from "@/types/models";

export function AdminCodigosPage() {
  const [codes, setCodes] = useState<LoyaltyCodeRow[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    adminFetchLoyaltyCodes()
      .then(setCodes)
      .catch(() => setError(true));
  }, []);

  if (error) {
    return <p className="text-sm text-destructive">No se pudieron cargar los códigos.</p>;
  }
  if (!codes) {
    return <p className="text-sm text-muted-foreground">Cargando códigos…</p>;
  }

  return (
    <div className="space-y-8">
      <AdminPageHeader title="Códigos de fidelidad" description="Generación y control de códigos de un solo uso." />
      <LoyaltyCodesPanel initialCodes={codes} />
    </div>
  );
}
