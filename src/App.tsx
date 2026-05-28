import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { useAuth } from "@/contexts/auth-context";
import { Toaster } from "@/components/ui/toaster";
import { PublicLayout } from "@/layouts/PublicLayout";
import { AdminLayout } from "@/layouts/AdminLayout";
import { HomePage } from "@/pages/HomePage";
import { ProductosPage } from "@/pages/ProductosPage";
import { EmpresasPage } from "@/pages/EmpresasPage";
import { ContactoPage } from "@/pages/ContactoPage";
import { SobreNosotrosPage } from "@/pages/SobreNosotrosPage";
import { ClientesFielesPage } from "@/pages/ClientesFielesPage";
import { LoginPage } from "@/pages/LoginPage";
import { AdminLoginPage } from "@/pages/AdminLoginPage";
import { AdminDashboardPage } from "@/pages/AdminDashboardPage";
import { AdminProductosPage } from "@/pages/AdminProductosPage";
import { AdminEmpresasPage } from "@/pages/AdminEmpresasPage";
import { AdminPedidosPage } from "@/pages/AdminPedidosPage";
import { AdminUsuariosPage } from "@/pages/AdminUsuariosPage";
import { AdminCodigosPage } from "@/pages/AdminCodigosPage";
import { AdminSitePage } from "@/pages/AdminSitePage";
import { AdminCuentaPage } from "@/pages/AdminCuentaPage";
import { RouteSeo } from "@/components/seo/route-seo";

function RequireAdmin() {
  const { user, status } = useAuth();
  if (status === "loading") {
    return <div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">Cargando…</div>;
  }
  if (!user || user.role !== "ADMIN") {
    return <Navigate to="/admin/login" replace />;
  }
  return <Outlet />;
}

export default function App() {
  return (
    <>
      <RouteSeo />
      <Routes>
        <Route path="/" element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="productos" element={<ProductosPage />} />
          <Route path="empresas" element={<EmpresasPage />} />
          <Route path="contacto" element={<ContactoPage />} />
          <Route path="sobre-nosotros" element={<SobreNosotrosPage />} />
          <Route path="clientes-fieles" element={<ClientesFielesPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="registro" element={<Navigate to="/login?tab=registro" replace />} />
          <Route path="impresoras" element={<Navigate to="/productos?categoria=MAQUINA" replace />} />
          <Route path="asistencia-tecnica" element={<Navigate to="/sobre-nosotros?seccion=asistencia" replace />} />
        </Route>

        <Route path="admin/login" element={<AdminLoginPage />} />

        <Route element={<RequireAdmin />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="productos" element={<AdminProductosPage />} />
            <Route path="empresas" element={<AdminEmpresasPage />} />
            <Route path="pedidos" element={<AdminPedidosPage />} />
            <Route path="usuarios" element={<AdminUsuariosPage />} />
            <Route path="codigos" element={<AdminCodigosPage />} />
            <Route path="sitio" element={<AdminSitePage />} />
            <Route path="cuenta" element={<AdminCuentaPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster />
    </>
  );
}
