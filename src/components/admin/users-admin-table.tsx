"use client";

import { useMemo, useState } from "react";
import type { AdminUserRow } from "@/types/models";
import { adminUpdateUserRole } from "@/lib/admin-api";
import { toast } from "@/components/ui/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Combobox } from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { TablePagination } from "./table-pagination";
import { ConfirmActionDialog } from "@/components/shared/confirm-action-dialog";
import { SetUserPasswordDialog } from "@/components/admin/set-user-password-dialog";

const ROLE_LABEL: Record<string, string> = {
  CUSTOMER: "Cliente",
  ADMIN: "Administrador",
};

type Props = { initialUsers: AdminUserRow[] };
type User = AdminUserRow;

const ROLE_OPTIONS = [
  { value: "ALL", label: "Todos los roles" },
  { value: "CUSTOMER", label: "Cliente" },
  { value: "ADMIN", label: "Admin" },
];

const LOYALTY_OPTIONS = [
  { value: "ALL", label: "Toda la fidelidad" },
  { value: "ACTIVE", label: "Fidelidad activa" },
  { value: "EXPIRED", label: "Fidelidad expirada" },
  { value: "NONE", label: "Sin fidelidad" },
];

export function UsersAdminTable({ initialUsers }: Props) {
  const [users, setUsers] = useState(initialUsers);
  const [rolePending, setRolePending] = useState<{
    userId: string;
    email: string;
    nextRole: string;
    prevRole: string;
  } | null>(null);
  const [passwordUser, setPasswordUser] = useState<{ userId: string; email: string } | null>(null);

  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState<string>("ALL");
  const [filterLoyalty, setFilterLoyalty] = useState<string>("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const applyRoleChange = async () => {
    if (!rolePending) return;
    const { userId, nextRole, email } = rolePending;
    const res = await adminUpdateUserRole(userId, nextRole);
    if (!res.ok) {
      const err = res.error ?? "No se pudo actualizar";
      toast({ variant: "destructive", title: "No se pudo cambiar el rol", description: err });
      throw new Error(err);
    }
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u)));
    toast({
      variant: "success",
      title: "Rol actualizado",
      description: `${email} ahora es ${ROLE_LABEL[nextRole] ?? nextRole}.`,
    });
  };

  const filtered = useMemo(() => {
    let list = users;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((u) =>
        u.email.toLowerCase().includes(q) || (u.name ?? "").toLowerCase().includes(q)
      );
    }
    if (filterRole !== "ALL") list = list.filter((u) => u.role === filterRole);
    if (filterLoyalty === "ACTIVE") {
      list = list.filter((u) => u.loyaltyExpiresAt && new Date(u.loyaltyExpiresAt) >= new Date());
    } else if (filterLoyalty === "EXPIRED") {
      list = list.filter((u) => u.loyaltyExpiresAt && new Date(u.loyaltyExpiresAt) < new Date());
    } else if (filterLoyalty === "NONE") {
      list = list.filter((u) => !u.loyaltyExpiresAt);
    }
    return list;
  }, [users, search, filterRole, filterLoyalty]);

  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const hasFilters = search || filterRole !== "ALL" || filterLoyalty !== "ALL";
  const resetFilters = () => { setSearch(""); setFilterRole("ALL"); setFilterLoyalty("ALL"); setPage(1); };

  return (
    <>
      <div className="relative z-20 rounded-xl border bg-card p-4 shadow-sm">
        <div className="flex flex-wrap items-end gap-4">
          <div className="grid min-w-[200px] flex-1 gap-1.5">
            <Label htmlFor="user-search" className="text-xs text-muted-foreground">Buscar usuario</Label>
            <Input
              id="user-search"
              placeholder="Email o nombre…"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="user-role" className="text-xs text-muted-foreground">Rol</Label>
            <Combobox
              id="user-role"
              options={ROLE_OPTIONS}
              value={filterRole}
              onValueChange={(v) => { setFilterRole(v); setPage(1); }}
              className="w-[170px]"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="user-loyalty" className="text-xs text-muted-foreground">Fidelidad</Label>
            <Combobox
              id="user-loyalty"
              options={LOYALTY_OPTIONS}
              value={filterLoyalty}
              onValueChange={(v) => { setFilterLoyalty(v); setPage(1); }}
              className="w-[200px]"
            />
          </div>
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={resetFilters} className="mb-0.5">Limpiar filtros</Button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        <table className="w-full min-w-[650px] text-left text-sm">
          <thead className="border-b bg-muted/50 text-muted-foreground">
            <tr>
              <th className="p-3">Email</th>
              <th className="p-3">Nombre</th>
              <th className="p-3">Rol</th>
              <th className="p-3">Fidelidad</th>
              <th className="p-3">Registrado</th>
              <th className="p-3">Contraseña</th>
            </tr>
          </thead>
          <tbody>
            {paged.map((u) => {
              const loyaltyActive = u.loyaltyExpiresAt && new Date(u.loyaltyExpiresAt) >= new Date();
              const loyaltyExpired = u.loyaltyExpiresAt && new Date(u.loyaltyExpiresAt) < new Date();
              return (
                <tr key={u.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="p-3 text-xs">{u.email}</td>
                  <td className="p-3">{u.name ?? "—"}</td>
                  <td className="p-3">
                    <Select
                      value={u.role}
                      onValueChange={(v) => {
                        if (v === u.role) return;
                        setRolePending({ userId: u.id, email: u.email, nextRole: v, prevRole: u.role });
                      }}
                    >
                      <SelectTrigger className="h-8 w-[120px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CUSTOMER">Cliente</SelectItem>
                        <SelectItem value="ADMIN">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="p-3">
                    {loyaltyActive && (
                      <div>
                        <Badge variant="default" className="text-[10px]">Activa</Badge>
                        <p className="mt-1 text-[10px] text-muted-foreground">
                          hasta {new Date(u.loyaltyExpiresAt!).toLocaleDateString("es-PY")}
                        </p>
                      </div>
                    )}
                    {loyaltyExpired && (
                      <div>
                        <Badge variant="destructive" className="text-[10px]">Expirada</Badge>
                        <p className="mt-1 text-[10px] text-muted-foreground">
                          {new Date(u.loyaltyExpiresAt!).toLocaleDateString("es-PY")}
                        </p>
                      </div>
                    )}
                    {!u.loyaltyExpiresAt && <span className="text-xs text-muted-foreground">—</span>}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString("es-PY") : "—"}
                  </td>
                  <td className="p-3">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 text-xs"
                      onClick={() => setPasswordUser({ userId: u.id, email: u.email })}
                    >
                      Cambiar
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="p-8 text-center text-muted-foreground">
            {users.length === 0 ? "Sin usuarios registrados." : "No hay usuarios que coincidan con los filtros."}
          </p>
        )}
        {filtered.length > 0 && (
          <TablePagination page={page} pageSize={pageSize} totalItems={filtered.length} onPageChange={setPage} onPageSizeChange={setPageSize} />
        )}
      </div>

      {passwordUser && (
        <SetUserPasswordDialog
          open={!!passwordUser}
          onOpenChange={(o) => !o && setPasswordUser(null)}
          userId={passwordUser.userId}
          email={passwordUser.email}
        />
      )}

      <ConfirmActionDialog
        open={!!rolePending}
        onOpenChange={(o) => !o && setRolePending(null)}
        title="¿Cambiar rol de usuario?"
        description={
          rolePending
            ? `Vas a cambiar el rol de ${rolePending.email} de «${ROLE_LABEL[rolePending.prevRole] ?? rolePending.prevRole}» a «${ROLE_LABEL[rolePending.nextRole] ?? rolePending.nextRole}». Quién es administrador puede gestionar todo el panel.`
            : ""
        }
        confirmLabel="Cambiar rol"
        onConfirm={applyRoleChange}
      />
    </>
  );
}
