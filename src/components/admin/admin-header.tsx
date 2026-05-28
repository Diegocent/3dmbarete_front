import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";

export function AdminHeader() {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 border-b border-primary/10 bg-card/95 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-card/90">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="hidden h-9 w-1 rounded-full bg-primary sm:block" aria-hidden />
          <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2">
            <Link to="/admin" className="text-lg font-bold tracking-tight text-primary">
              3D Mbarete
            </Link>
            <span className="w-fit rounded-md bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-primary">
              Admin
            </span>
          </div>
        </div>
        <nav className="flex flex-wrap items-center gap-1.5 text-sm" aria-label="Administración">
          <Button asChild variant="ghost" size="sm" className="text-foreground/80 hover:text-primary">
            <Link to="/admin">Inicio</Link>
          </Button>
          <Button asChild variant="ghost" size="sm" className="text-foreground/80 hover:text-primary">
            <Link to="/admin/productos">Productos</Link>
          </Button>
          <Button asChild variant="ghost" size="sm" className="text-foreground/80 hover:text-primary">
            <Link to="/admin/empresas">Empresas</Link>
          </Button>
          <Button asChild variant="ghost" size="sm" className="text-foreground/80 hover:text-primary">
            <Link to="/admin/pedidos">Pedidos</Link>
          </Button>
          <Button asChild variant="ghost" size="sm" className="text-foreground/80 hover:text-primary">
            <Link to="/admin/usuarios">Usuarios</Link>
          </Button>
          <Button asChild variant="ghost" size="sm" className="text-foreground/80 hover:text-primary">
            <Link to="/admin/codigos">Códigos</Link>
          </Button>
          <Button asChild variant="ghost" size="sm" className="text-foreground/80 hover:text-primary">
            <Link to="/admin/sitio">Sitio</Link>
          </Button>
          <Button asChild variant="ghost" size="sm" className="text-foreground/80 hover:text-primary">
            <Link to="/admin/cuenta">Mi cuenta</Link>
          </Button>
          <Button asChild variant="outline" size="sm" className="border-primary/20">
            <Link to="/">Ver sitio</Link>
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              void signOut().then(() => navigate("/admin/login", { replace: true }));
            }}
          >
            Salir
          </Button>
        </nav>
      </div>
    </header>
  );
}
