import { useEffect, useState } from "react";
import { AdminPageHeader } from "@/components/brand/admin-page-header";
import { ProductAdminPanel } from "@/components/admin/product-admin-panel";
import { adminFetchProducts } from "@/lib/admin-api";
import type { AdminProduct } from "@/types/models";

export function AdminProductosPage() {
  const [products, setProducts] = useState<AdminProduct[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    adminFetchProducts()
      .then(setProducts)
      .catch(() => setError(true));
  }, []);

  if (error) {
    return <p className="text-sm text-destructive">No se pudo cargar el catálogo. Verificá la API y tu sesión.</p>;
  }
  if (!products) {
    return <p className="text-sm text-muted-foreground">Cargando productos…</p>;
  }

  return (
    <div className="space-y-8">
      <AdminPageHeader title="Productos" description="Alta, edición y baja de artículos del catálogo público." />
      <ProductAdminPanel initialProducts={products} />
    </div>
  );
}
