import { Suspense } from "react";
import { Link } from "react-router-dom";
import { AuthSplitLayout } from "@/components/brand/auth-split-layout";
import { AccesoTabs } from "@/components/features/auth/acceso-tabs";

function AccesoFallback() {
  return (
    <div className="space-y-4 rounded-xl border bg-card p-6 shadow-sm">
      <div className="h-10 animate-pulse rounded-md bg-muted" />
      <div className="h-40 animate-pulse rounded-md bg-muted" />
    </div>
  );
}

export function LoginPage() {
  return (
    <AuthSplitLayout
      eyebrow="Cuenta cliente"
      title="Accedé a 3D Mbarete"
      subtitle="Iniciá sesión o creá tu cuenta para comprar, ver el carrito y el programa clientes fieles cuando tengas el código activo."
      asideFooter={
        <div className="flex flex-col gap-2">
          <Link to="/" className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            Volver al inicio
          </Link>
        </div>
      }
    >
      <Suspense fallback={<AccesoFallback />}>
        <AccesoTabs />
      </Suspense>
    </AuthSplitLayout>
  );
}
