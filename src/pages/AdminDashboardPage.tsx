import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AdminPageHeader } from "@/components/brand/admin-page-header";

export function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Panel"
        description="Gestioná catálogo, pedidos y usuarios desde un mismo lugar. Las secciones usan el mismo lenguaje visual del sistema."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="admin-dashboard-card">
          <CardHeader>
            <CardTitle className="text-lg">Productos</CardTitle>
            <CardDescription>Alta por categoría, galería y consejos técnicos.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link to="/admin/productos">Abrir</Link>
            </Button>
          </CardContent>
        </Card>
        <Card className="admin-dashboard-card">
          <CardHeader>
            <CardTitle className="text-lg">Empresas</CardTitle>
            <CardDescription>Aliados en la página «Empresas»: una imagen por empresa.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link to="/admin/empresas">Abrir</Link>
            </Button>
          </CardContent>
        </Card>
        <Card className="admin-dashboard-card">
          <CardHeader>
            <CardTitle className="text-lg">Pedidos</CardTitle>
            <CardDescription>Listado de solicitudes desde el carrito.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link to="/admin/pedidos">Abrir</Link>
            </Button>
          </CardContent>
        </Card>
        <Card className="admin-dashboard-card">
          <CardHeader>
            <CardTitle className="text-lg">Usuarios</CardTitle>
            <CardDescription>Roles y vencimiento de clientes fieles.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link to="/admin/usuarios">Abrir</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
