import { useEffect, useState } from "react";
import { AdminPageHeader } from "@/components/brand/admin-page-header";
import { OrdersAdminTable } from "@/components/admin/orders-admin-table";
import { adminFetchOrders } from "@/lib/admin-api";
import type { OrderAdminRow } from "@/types/models";

export function AdminPedidosPage() {
  const [orders, setOrders] = useState<OrderAdminRow[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    adminFetchOrders()
      .then(setOrders)
      .catch(() => setError(true));
  }, []);

  if (error) {
    return <p className="text-sm text-destructive">No se pudieron cargar los pedidos.</p>;
  }
  if (!orders) {
    return <p className="text-sm text-muted-foreground">Cargando pedidos…</p>;
  }

  return (
    <div className="space-y-8">
      <AdminPageHeader title="Pedidos" description="Seguimiento de solicitudes generadas desde el carrito." />
      <OrdersAdminTable initialOrders={orders} />
    </div>
  );
}
