import { AdminPasswordForm } from "@/components/admin/admin-password-form";

export function AdminCuentaPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Mi cuenta</h1>
        <p className="text-sm text-muted-foreground">Seguridad de acceso al panel de administración.</p>
      </div>
      <AdminPasswordForm />
    </div>
  );
}
