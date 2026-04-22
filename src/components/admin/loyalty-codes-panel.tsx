"use client";

import { useMemo, useState } from "react";
import type { LoyaltyCodeRow } from "@/types/models";
import {
  adminCreateLoyaltyCodes,
  adminDeleteLoyaltyCode,
  adminFetchLoyaltyCodes,
  adminUpdateLoyaltyCode,
} from "@/lib/admin-api";
import { toast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Combobox } from "@/components/ui/combobox";
import { TablePagination } from "./table-pagination";
import { ConfirmActionDialog } from "@/components/shared/confirm-action-dialog";

type Props = { initialCodes: LoyaltyCodeRow[] };
type LoyaltyCode = LoyaltyCodeRow;

const CODE_STATUS_OPTIONS = [
  { value: "ALL", label: "Todos los estados" },
  { value: "AVAILABLE", label: "Disponible" },
  { value: "INACTIVE", label: "Inactivo" },
  { value: "EXPIRED", label: "Expirado" },
];

function codeStatus(c: LoyaltyCode): { label: string; variant: "default" | "secondary" | "destructive" | "outline"; key: string } {
  if (!c.isActive) return { label: "Inactivo", variant: "secondary", key: "INACTIVE" };
  if (new Date(c.expiresAt) < new Date()) return { label: "Expirado", variant: "destructive", key: "EXPIRED" };
  return { label: "Disponible", variant: "default", key: "AVAILABLE" };
}

export function LoyaltyCodesPanel({ initialCodes }: Props) {
  const [codes, setCodes] = useState(initialCodes);
  const [quantity, setQuantity] = useState(1);
  const [generateValidityDays, setGenerateValidityDays] = useState(90);
  const [generateIsActive, setGenerateIsActive] = useState(true);
  const [busy, setBusy] = useState(false);
  const [rowBusyId, setRowBusyId] = useState<string | null>(null);
  const [extendDaysById, setExtendDaysById] = useState<Record<string, number>>({});
  const [msg, setMsg] = useState<string | null>(null);
  const [lastGenerated, setLastGenerated] = useState<string[]>([]);
  const [generateConfirmOpen, setGenerateConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; code: string } | null>(null);

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const executeGenerate = async () => {
    setBusy(true);
    setMsg(null);
    setLastGenerated([]);
    try {
      const res = await adminCreateLoyaltyCodes(quantity, generateValidityDays, generateIsActive);
      if (!res.ok) {
        const err = res.error ?? "Error";
        setMsg(err);
        toast({ variant: "destructive", title: "No se pudieron generar códigos", description: err });
        throw new Error(err);
      }
      setMsg(`${res.codes.length} código(s) generados`);
      setLastGenerated(res.codes);
      const fresh = await adminFetchLoyaltyCodes();
      setCodes(fresh);
      toast({
        variant: "success",
        title: "Códigos generados",
        description: `Se crearon ${res.codes.length} código(s) reutilizables (vigencia ${generateValidityDays} día(s)).`,
      });
    } finally {
      setBusy(false);
    }
  };

  const toggleCodeActive = async (c: LoyaltyCode) => {
    setRowBusyId(c.id);
    try {
      const res = await adminUpdateLoyaltyCode(c.id, { isActive: !c.isActive });
      if (!res.ok) {
        const err = res.error ?? "No se pudo actualizar";
        toast({ variant: "destructive", title: "No se pudo cambiar estado", description: err });
        return;
      }
      setCodes((prev) => prev.map((x) => (x.id === c.id ? { ...x, isActive: !x.isActive } : x)));
      toast({
        variant: "success",
        title: c.isActive ? "Código inactivado" : "Código activado",
        description: `${c.code} ahora está ${c.isActive ? "inactivo" : "activo"}.`,
      });
    } finally {
      setRowBusyId(null);
    }
  };

  const renewCode = async (c: LoyaltyCode) => {
    const days = extendDaysById[c.id] ?? c.validityDays ?? 90;
    setRowBusyId(c.id);
    try {
      const res = await adminUpdateLoyaltyCode(c.id, { validityDays: days });
      if (!res.ok) {
        const err = res.error ?? "No se pudo actualizar";
        toast({ variant: "destructive", title: "No se pudo renovar vigencia", description: err });
        return;
      }
      const nextExpiresAt = new Date(Date.now() + days * 86400000).toISOString();
      setCodes((prev) =>
        prev.map((x) => (x.id === c.id ? { ...x, validityDays: days, expiresAt: nextExpiresAt } : x)),
      );
      toast({
        variant: "success",
        title: "Vigencia actualizada",
        description: `${c.code} ahora otorga ${days} día(s) y vence el ${new Date(nextExpiresAt).toLocaleDateString("es-PY")}.`,
      });
    } finally {
      setRowBusyId(null);
    }
  };

  const executeDelete = async () => {
    if (!deleteTarget) return;
    const { id, code } = deleteTarget;
    const res = await adminDeleteLoyaltyCode(id);
    if (!res.ok) {
      const err = res.error ?? "No se pudo eliminar";
      toast({ variant: "destructive", title: "No se pudo eliminar", description: err });
      throw new Error(err);
    }
    toast({ variant: "success", title: "Código eliminado", description: `Se quitó ${code} del sistema.` });
    setCodes((prev) => prev.filter((c) => c.id !== id));
  };

  const available = codes.filter((c) => c.isActive && new Date(c.expiresAt) >= new Date());
  const inactive = codes.filter((c) => !c.isActive);
  const expired = codes.filter((c) => c.isActive && new Date(c.expiresAt) < new Date());

  const filtered = useMemo(() => {
    let list = codes;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((c) => c.code.toLowerCase().includes(q));
    }
    if (filterStatus !== "ALL") {
      list = list.filter((c) => codeStatus(c).key === filterStatus);
    }
    return list;
  }, [codes, search, filterStatus]);

  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const hasFilters = search || filterStatus !== "ALL";
  const resetFilters = () => { setSearch(""); setFilterStatus("ALL"); setPage(1); };

  return (
    <div className="space-y-8">
      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <h2 className="text-lg font-semibold">Generar códigos</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Los códigos son reutilizables para múltiples clientes. Podés activarlos/inactivarlos y ajustar vigencia.
        </p>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="qty" className="text-xs text-muted-foreground">Cantidad a generar</Label>
            <Input
              id="qty"
              type="number"
              min={1}
              max={50}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
              className="w-24"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="validity-days" className="text-xs text-muted-foreground">Días de vigencia inicial</Label>
            <Input
              id="validity-days"
              type="number"
              min={1}
              max={3650}
              value={generateValidityDays}
              onChange={(e) => setGenerateValidityDays(Math.max(1, parseInt(e.target.value, 10) || 1))}
              className="w-28"
            />
          </div>
          <label className="mb-1 flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={generateIsActive}
              onChange={(e) => setGenerateIsActive(e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            Crear como activo
          </label>
          <Button type="button" onClick={() => setGenerateConfirmOpen(true)} disabled={busy}>
            {busy ? "Generando…" : "Generar"}
          </Button>
        </div>
        {msg && <p className="mt-3 text-sm text-primary">{msg}</p>}
        {lastGenerated.length > 0 && (
          <div className="mt-4 rounded-lg border bg-muted/50 p-4">
            <p className="mb-2 text-sm font-medium">Códigos generados (copialos antes de salir):</p>
            <ul className="space-y-1 font-mono text-sm">
              {lastGenerated.map((c) => (
                <li key={c} className="select-all">{c}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-5 text-center shadow-sm">
          <p className="text-3xl font-bold text-primary">{available.length}</p>
          <p className="text-sm text-muted-foreground">Disponibles</p>
        </div>
        <div className="rounded-xl border bg-card p-5 text-center shadow-sm">
          <p className="text-3xl font-bold">{inactive.length}</p>
          <p className="text-sm text-muted-foreground">Inactivos</p>
        </div>
        <div className="rounded-xl border bg-card p-5 text-center shadow-sm">
          <p className="text-3xl font-bold text-destructive">{expired.length}</p>
          <p className="text-sm text-muted-foreground">Expirados</p>
        </div>
      </div>

      <div className="relative z-20 rounded-xl border bg-card p-4 shadow-sm">
        <div className="flex flex-wrap items-end gap-4">
          <div className="grid min-w-[200px] flex-1 gap-1.5">
            <Label htmlFor="code-search" className="text-xs text-muted-foreground">Buscar código</Label>
            <Input
              id="code-search"
              placeholder="Código MBR-…"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="code-status" className="text-xs text-muted-foreground">Estado del código</Label>
            <Combobox
              id="code-status"
              options={CODE_STATUS_OPTIONS}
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
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="border-b bg-muted/50 text-muted-foreground">
            <tr>
              <th className="p-3">Código</th>
              <th className="p-3">Estado</th>
              <th className="p-3">Vigencia</th>
              <th className="p-3">Creado</th>
              <th className="p-3 text-right">Acción</th>
            </tr>
          </thead>
          <tbody>
            {paged.map((c) => {
              const s = codeStatus(c);
              return (
                <tr key={c.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="p-3 font-mono font-medium">{c.code}</td>
                  <td className="p-3">
                    <Badge variant={s.variant}>{s.label}</Badge>
                  </td>
                  <td className="p-3 text-xs">
                    {c.validityDays} día(s) · vence {new Date(c.expiresAt).toLocaleDateString("es-PY")}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {new Date(c.createdAt).toLocaleDateString("es-PY")}
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex flex-wrap justify-end gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant={c.isActive ? "outline" : "default"}
                        disabled={rowBusyId === c.id}
                        onClick={() => void toggleCodeActive(c)}
                      >
                        {c.isActive ? "Inactivar" : "Activar"}
                      </Button>
                      <Input
                        type="number"
                        min={1}
                        max={3650}
                        className="h-8 w-24"
                        value={extendDaysById[c.id] ?? c.validityDays}
                        onChange={(e) =>
                          setExtendDaysById((prev) => ({
                            ...prev,
                            [c.id]: Math.max(1, parseInt(e.target.value, 10) || 1),
                          }))
                        }
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        disabled={rowBusyId === c.id}
                        onClick={() => void renewCode(c)}
                      >
                        Actualizar vigencia
                      </Button>
                      <Button type="button" size="sm" variant="destructive" onClick={() => setDeleteTarget({ id: c.id, code: c.code })}>
                        Eliminar
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="p-8 text-center text-muted-foreground">
            {codes.length === 0 ? "No hay códigos creados. Generá el primero arriba." : "No hay códigos que coincidan con los filtros."}
          </p>
        )}
        {filtered.length > 0 && (
          <TablePagination page={page} pageSize={pageSize} totalItems={filtered.length} onPageChange={setPage} onPageSizeChange={setPageSize} />
        )}
      </div>

      <ConfirmActionDialog
        open={generateConfirmOpen}
        onOpenChange={setGenerateConfirmOpen}
        title="¿Generar códigos de fidelidad?"
        description={`Se van a crear ${quantity} código(s) reutilizables, ${generateIsActive ? "activos" : "inactivos"}, con vigencia inicial de ${generateValidityDays} día(s).`}
        confirmLabel="Generar"
        confirmLoadingLabel="Generando…"
        onConfirm={executeGenerate}
      />

      <ConfirmActionDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="¿Eliminar código?"
        description={
          deleteTarget
            ? `Vas a eliminar el código ${deleteTarget.code}. Si ya fue usado o compartido, asegurate de que ya no lo necesitás.`
            : ""
        }
        confirmLabel="Eliminar"
        onConfirm={executeDelete}
      />
    </div>
  );
}
