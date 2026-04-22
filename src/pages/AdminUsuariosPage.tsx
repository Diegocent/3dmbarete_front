import { useEffect, useState } from "react";
import { AdminPageHeader } from "@/components/brand/admin-page-header";
import { UsersAdminTable } from "@/components/admin/users-admin-table";
import { adminFetchUsers } from "@/lib/admin-api";
import type { AdminUserRow } from "@/types/models";

export function AdminUsuariosPage() {
  const [users, setUsers] = useState<AdminUserRow[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    adminFetchUsers()
      .then(setUsers)
      .catch(() => setError(true));
  }, []);

  if (error) {
    return <p className="text-sm text-destructive">No se pudieron cargar los usuarios.</p>;
  }
  if (!users) {
    return <p className="text-sm text-muted-foreground">Cargando usuarios…</p>;
  }

  return (
    <div className="space-y-8">
      <AdminPageHeader title="Usuarios" description="Roles y control de acceso al programa clientes fieles." />
      <UsersAdminTable initialUsers={users} />
    </div>
  );
}
