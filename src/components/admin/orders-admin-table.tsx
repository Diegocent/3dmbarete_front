"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { OrderAdminRow } from "@/types/models";
import { adminUpdateOrderStatus } from "@/lib/admin-api";
import { toast } from "@/components/ui/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Combobox } from "@/components/ui/combobox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TablePagination } from "./table-pagination";
import { ConfirmActionDialog } from "@/components/shared/confirm-action-dialog";

type Props = { initialOrders: OrderAdminRow[] };

function contactLabel(o: OrderAdminRow): string {
  return o.guestName?.trim() || o.user?.name?.trim() || "—";
}

function contactEmail(o: OrderAdminRow): string {
  return o.guestEmail?.trim() || o.user?.email || "—";
}

const ORDER_STATUS_OPTIONS = [
  { value: "ALL", label: "Todos los estados" },
  { value: "PENDING", label: "Pendiente" },
  { value: "CONTACTED", label: "Contactado" },
  { value: "CLOSED", label: "Cerrado" },
  { value: "EXPIRED", label: "Expirado" },
];

const STATUS_MAP: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  PENDING: { label: "Pendiente", variant: "default" },
  CONTACTED: { label: "Contactado", variant: "secondary" },
  CLOSED: { label: "Cerrado", variant: "outline" },
  EXPIRED: { label: "Expirado", variant: "destructive" },
};

export function OrdersAdminTable({ initialOrders }: Props) {
  const [orders, setOrders] = useState(initialOrders);
  const [detailOrder, setDetailOrder] = useState<OrderAdminRow | null>(null);
  const [orderStatusPending, setOrderStatusPending] = useState<{
    orderId: string;
    nextStatus: string;
    prevStatus: string;
  } | null>(null);
  const statusConfirmOpenRef = useRef(false);

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  statusConfirmOpenRef.current = !!orderStatusPending;

  useEffect(() => {
    setOrders(initialOrders);
  }, [initialOrders]);

  const applyOrderStatusChange = async () => {
    if (!orderStatusPending) return;
    const { orderId, nextStatus } = orderStatusPending;
    const res = await adminUpdateOrderStatus(orderId, nextStatus);
    if (!res.ok) {
      const err = res.error ?? "No se pudo actualizar";
      toast({ variant: "destructive", title: "No se pudo cambiar el estado", description: err });
      throw new Error(err);
    }
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)));
    setDetailOrder((prev) => (prev?.id === orderId ? { ...prev, status: nextStatus } : prev));
    const nextLabel = STATUS_MAP[nextStatus]?.label ?? nextStatus;
    toast({ variant: "success", title: "Estado actualizado", description: `El pedido quedó como «${nextLabel}».` });
  };

  const parseItems = (json: string) => {
    try { return JSON.parse(json) as { name: string; qty: number }[]; }
    catch { return []; }
  };

  const filtered = useMemo(() => {
    let list = orders;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((o) =>
        (o.guestEmail ?? "").toLowerCase().includes(q) ||
        (o.guestName ?? "").toLowerCase().includes(q) ||
        (o.guestPhone ?? "").toLowerCase().includes(q) ||
        (o.guestAddress ?? "").toLowerCase().includes(q) ||
        (o.user?.email ?? "").toLowerCase().includes(q) ||
        (o.user?.name ?? "").toLowerCase().includes(q) ||
        o.id.toLowerCase().includes(q) ||
        parseItems(o.itemsJson).some((i) => i.name.toLowerCase().includes(q))
      );
    }
    if (filterStatus !== "ALL") list = list.filter((o) => o.status === filterStatus);
    return list;
  }, [orders, search, filterStatus]);

  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const hasFilters = search || filterStatus !== "ALL";
  const resetFilters = () => { setSearch(""); setFilterStatus("ALL"); setPage(1); };

  return (
    <>
      <div className="relative z-20 rounded-xl border bg-card p-4 shadow-sm">
        <div className="flex flex-wrap items-end gap-4">
          <div className="grid min-w-[200px] flex-1 gap-1.5">
            <Label htmlFor="order-search" className="text-xs text-muted-foreground">Buscar pedido</Label>
            <Input
              id="order-search"
              placeholder="Email, ID o producto…"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="order-status" className="text-xs text-muted-foreground">Estado del pedido</Label>
            <Combobox
              id="order-status"
              options={ORDER_STATUS_OPTIONS}
              value={filterStatus}
              onValueChange={(v) => { setFilterStatus(v); setPage(1); }}
              className="w-[200px]"
            />
          </div>
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={resetFilters} className="mb-0.5">Limpiar filtros</Button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        <table className="w-full min-w-[750px] text-left text-sm">
          <thead className="border-b bg-muted/50 text-muted-foreground">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Fecha</th>
              <th className="p-3">Contacto</th>
              <th className="p-3">Productos</th>
              <th className="p-3">Estado</th>
              <th className="p-3">Expira</th>
              <th className="p-3 text-right">Detalle</th>
            </tr>
          </thead>
          <tbody>
            {paged.map((o) => {
              const items = parseItems(o.itemsJson);
              const s = STATUS_MAP[o.status] ?? { label: o.status, variant: "outline" as const };
              const isExpiredTime = o.expiresAt && new Date(o.expiresAt) < new Date();
              return (
                <tr key={o.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="p-3 font-mono text-xs text-muted-foreground">{o.id.slice(0, 8)}…</td>
                  <td className="p-3 whitespace-nowrap text-xs">
                    {new Date(o.createdAt).toLocaleDateString("es-PY")}
                    <br />
                    <span className="text-muted-foreground">{new Date(o.createdAt).toLocaleTimeString("es-PY", { hour: "2-digit", minute: "2-digit" })}</span>
                  </td>
                  <td className="p-3 text-xs">
                    <div className="font-medium text-foreground">{contactLabel(o)}</div>
                    <div className="text-muted-foreground">{contactEmail(o)}</div>
                    {o.userId ? <div className="mt-0.5 text-[10px] uppercase tracking-wide text-primary">Cuenta</div> : null}
                  </td>
                  <td className="p-3">
                    <ul className="space-y-0.5">
                      {items.slice(0, 3).map((i, idx) => (
                        <li key={idx} className="text-xs">
                          <span className="font-medium">{i.name}</span>{" "}
                          <span className="text-muted-foreground">×{i.qty}</span>
                        </li>
                      ))}
                      {items.length > 3 && <li className="text-xs text-muted-foreground">+{items.length - 3} más…</li>}
                    </ul>
                  </td>
                  <td className="p-3">
                    <Badge variant={s.variant}>{s.label}</Badge>
                  </td>
                  <td className="p-3 whitespace-nowrap text-xs">
                    {o.expiresAt ? (
                      <span className={isExpiredTime ? "text-destructive font-medium" : "text-muted-foreground"}>
                        {new Date(o.expiresAt).toLocaleDateString("es-PY")}
                      </span>
                    ) : "—"}
                  </td>
                  <td className="p-3 text-right">
                    <Button size="sm" variant="outline" onClick={() => setDetailOrder(o)}>
                      Ver
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="p-8 text-center text-muted-foreground">
            {orders.length === 0 ? "Sin pedidos aún." : "No hay pedidos que coincidan con los filtros."}
          </p>
        )}
        {filtered.length > 0 && (
          <TablePagination page={page} pageSize={pageSize} totalItems={filtered.length} onPageChange={setPage} onPageSizeChange={setPageSize} />
        )}
      </div>

      <Dialog
        open={!!detailOrder}
        onOpenChange={(open) => {
          if (!open && statusConfirmOpenRef.current) return;
          if (!open) setDetailOrder(null);
        }}
      >
        {detailOrder && (
          <DialogContent
            className="max-h-[90vh] max-w-xl overflow-y-auto"
            onInteractOutside={(e) => {
              if (orderStatusPending) e.preventDefault();
            }}
            onEscapeKeyDown={(e) => {
              if (orderStatusPending) e.preventDefault();
            }}
          >
            <DialogHeader>
              <DialogTitle>Pedido {detailOrder.id.slice(0, 8)}…</DialogTitle>
              <DialogDescription>
                Creado el {new Date(detailOrder.createdAt).toLocaleString("es-PY")}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="rounded-lg border border-primary/15 bg-primary/5 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-primary">Quién pide</p>
                <dl className="mt-2 space-y-1.5 text-sm">
                  <div>
                    <dt className="text-xs text-muted-foreground">Nombre</dt>
                    <dd>{detailOrder.guestName?.trim() || detailOrder.user?.name || "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Email</dt>
                    <dd>{detailOrder.guestEmail?.trim() || detailOrder.user?.email || "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Teléfono</dt>
                    <dd>{detailOrder.guestPhone?.trim() || "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Entrega / dirección</dt>
                    <dd className="whitespace-pre-wrap">{detailOrder.guestAddress?.trim() || "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Cuenta</dt>
                    <dd>{detailOrder.userId ? "Cliente registrado (sesión)" : "Invitado"}</dd>
                  </div>
                </dl>
              </div>
              <div>
                <Label htmlFor="detail-status" className="text-xs text-muted-foreground">Estado del pedido</Label>
                <Select
                  value={detailOrder.status}
                  onValueChange={(v) => {
                    if (v === detailOrder.status) return;
                    setOrderStatusPending({
                      orderId: detailOrder.id,
                      nextStatus: v,
                      prevStatus: detailOrder.status,
                    });
                  }}
                >
                  <SelectTrigger id="detail-status" className="mt-1 h-9 w-full max-w-[220px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PENDING">Pendiente</SelectItem>
                    <SelectItem value="CONTACTED">Contactado</SelectItem>
                    <SelectItem value="CLOSED">Cerrado</SelectItem>
                    <SelectItem value="EXPIRED">Expirado</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {detailOrder.expiresAt && (
                <div>
                  <Label className="text-xs text-muted-foreground">Fecha de expiración</Label>
                  <p className={`mt-1 text-sm ${new Date(detailOrder.expiresAt) < new Date() ? "text-destructive font-medium" : ""}`}>
                    {new Date(detailOrder.expiresAt).toLocaleString("es-PY")}
                  </p>
                </div>
              )}

              <div>
                <Label className="mb-2 text-xs text-muted-foreground">Productos del pedido</Label>
                <div className="mt-1 rounded-lg border">
                  <table className="w-full text-sm">
                    <thead className="border-b bg-muted/50">
                      <tr>
                        <th className="p-2 text-left text-xs text-muted-foreground">Producto</th>
                        <th className="p-2 text-right text-xs text-muted-foreground">Cant.</th>
                      </tr>
                    </thead>
                    <tbody>
                      {parseItems(detailOrder.itemsJson).map((i, idx) => (
                        <tr key={idx} className="border-b last:border-0">
                          <td className="p-2">{i.name}</td>
                          <td className="p-2 text-right font-mono">{i.qty}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {detailOrder.notes && (
                <div>
                  <Label className="text-xs text-muted-foreground">Notas del cliente</Label>
                  <p className="mt-1 rounded-lg border bg-muted/30 p-3 text-sm">{detailOrder.notes}</p>
                </div>
              )}
            </div>
          </DialogContent>
        )}
      </Dialog>

      <ConfirmActionDialog
        open={!!orderStatusPending}
        onOpenChange={(o) => !o && setOrderStatusPending(null)}
        title="¿Cambiar estado del pedido?"
        description={
          orderStatusPending && detailOrder?.id === orderStatusPending.orderId
            ? `El pedido de ${contactEmail(detailOrder)} pasará de «${STATUS_MAP[orderStatusPending.prevStatus]?.label ?? orderStatusPending.prevStatus}» a «${STATUS_MAP[orderStatusPending.nextStatus]?.label ?? orderStatusPending.nextStatus}».`
            : orderStatusPending
              ? `El pedido ${orderStatusPending.orderId.slice(0, 8)}… pasará de «${STATUS_MAP[orderStatusPending.prevStatus]?.label ?? orderStatusPending.prevStatus}» a «${STATUS_MAP[orderStatusPending.nextStatus]?.label ?? orderStatusPending.nextStatus}».`
              : ""
        }
        confirmLabel="Cambiar estado"
        onConfirm={applyOrderStatusChange}
      />
    </>
  );
}
