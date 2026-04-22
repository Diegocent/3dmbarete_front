import { Navigate } from "react-router-dom";
import { AuthSplitLayout } from "@/components/brand/auth-split-layout";
import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { useAuth } from "@/contexts/auth-context";

export function AdminLoginPage() {
  const { user, status } = useAuth();
  if (status === "loading") {
    return <div className="flex min-h-dvh items-center justify-center text-sm text-muted-foreground">Cargando…</div>;
  }
  if (user?.role === "ADMIN") {
    return <Navigate to="/admin" replace />;
  }
  return (
    <AuthSplitLayout
      mode="admin"
      eyebrow="Administración"
      title="Panel 3D Mbarete"
      subtitle="Ingresá con la cuenta autorizada para gestionar catálogo, pedidos y usuarios."
    >
      <AdminLoginForm />
    </AuthSplitLayout>
  );
}
