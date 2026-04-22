"use client";

import { lazy, Suspense, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, ShoppingBag } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useCartStore } from "@/store/cart-store";
import { SITE_CONTENT_MAX } from "@/lib/constants";
import { SearchBar } from "@/components/features/search/search-bar";
import { ConfirmActionDialog } from "@/components/shared/confirm-action-dialog";

const CartDrawer = lazy(() => import("@/components/layout/cart-drawer").then((m) => ({ default: m.CartDrawer })));

const links = [
  { href: "/productos", label: "Productos" },
  { href: "/empresas", label: "Empresas" },
  { href: "/sobre-nosotros", label: "Sobre nosotros" },
  { href: "/contacto", label: "Contacto" },
];

const navLinkClassBar =
  "shrink-0 whitespace-nowrap rounded-md px-2 py-1.5 text-xs font-medium transition-colors hover:bg-accent hover:text-accent-foreground lg:px-2.5 lg:text-sm";

const navLinkClassSheet =
  "rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground";

export function SiteHeader() {
  const { pathname } = useLocation();
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);
  const count = useCartStore((s) => s.lines.reduce((a, l) => a + l.qty, 0));
  const { user, signOut } = useAuth();

  const openSignOutDialog = (closeMobileMenu?: () => void) => {
    closeMobileMenu?.();
    setSignOutOpen(true);
  };

  const executeSignOut = async () => {
    await signOut();
    setMobileOpen(false);
    window.location.href = "/";
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div
          className={cn(
            SITE_CONTENT_MAX,
            "flex h-16 items-center gap-2 sm:gap-3",
          )}
        >
          <Link to="/" className="flex min-w-0 shrink-0 items-center gap-2">
            <span className="relative block h-9 w-24 shrink-0 sm:h-10 sm:w-28 md:w-32">
              <img src="/images/logo-color.png" alt="3D Mbarete" className="h-full w-full object-contain object-left" />
            </span>
          </Link>

          <nav
            className={cn(
              "hidden min-h-0 min-w-0 flex-1 items-center justify-center gap-x-0.5 overflow-x-auto overscroll-x-contain py-1 md:flex",
              "[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden",
            )}
            aria-label="Principal"
          >
            {links.map((l) => (
              <Link
                key={l.href}
                to={l.href}
                className={cn(
                  navLinkClassBar,
                  pathname === l.href && "bg-accent text-accent-foreground",
                )}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="hidden min-w-0 shrink-0 items-center gap-1.5 md:flex md:gap-2">
            <div className="w-[8.5rem] shrink-0 sm:w-36 lg:w-[9.25rem]">
              <SearchBar compact />
            </div>
            {!user ? (
              <Button asChild variant="outline" size="sm" className="shrink-0 whitespace-nowrap shadow-sm">
                <Link to="/login">Acceder</Link>
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0 whitespace-nowrap shadow-sm"
                onClick={() => openSignOutDialog()}
              >
                Salir
              </Button>
            )}
            <Button
              variant="outline"
              size="icon"
              className="relative shrink-0 shadow-sm"
              aria-label={count > 0 ? `Carrito (${count > 99 ? "99+" : count})` : "Carrito"}
              onClick={() => setCartOpen(true)}
            >
              <ShoppingBag className="h-5 w-5" />
              {count > 0 ? (
                <span
                  className={cn(
                    "absolute -right-1 -top-1 flex h-5 items-center justify-center rounded-full bg-primary text-[10px] font-semibold leading-none text-primary-foreground tabular-nums ring-2 ring-background",
                    count > 99 ? "min-w-[22px] px-0.5" : "w-5",
                  )}
                >
                  {count > 99 ? "99+" : count}
                </span>
              ) : null}
            </Button>
          </div>

          <div className="ml-auto flex items-center gap-1.5 md:hidden">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="shadow-sm" aria-label="Abrir menú">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[min(100%,320px)]">
                <div className="mb-4 w-full min-w-0">
                  <SearchBar />
                </div>
                {!user ? (
                  <Button asChild variant="default" className="mb-4 w-full shadow-sm">
                    <Link to="/login" onClick={() => setMobileOpen(false)}>
                      Acceder
                    </Link>
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    className="mb-4 w-full shadow-sm"
                    onClick={() => openSignOutDialog(() => setMobileOpen(false))}
                  >
                    Salir
                  </Button>
                )}
                <nav className="flex flex-col gap-1" aria-label="Principal">
                  {links.map((l) => (
                    <Link
                      key={l.href}
                      to={l.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        navLinkClassSheet,
                        pathname === l.href && "bg-accent text-accent-foreground",
                      )}
                    >
                      {l.label}
                    </Link>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>

            <Button
              variant="outline"
              size="icon"
              className="relative shrink-0 shadow-sm"
              aria-label={count > 0 ? `Carrito (${count > 99 ? "99+" : count})` : "Carrito"}
              onClick={() => setCartOpen(true)}
            >
              <ShoppingBag className="h-5 w-5" />
              {count > 0 ? (
                <span
                  className={cn(
                    "absolute -right-1 -top-1 flex h-5 items-center justify-center rounded-full bg-primary text-[10px] font-semibold leading-none text-primary-foreground tabular-nums ring-2 ring-background",
                    count > 99 ? "min-w-[22px] px-0.5" : "w-5",
                  )}
                >
                  {count > 99 ? "99+" : count}
                </span>
              ) : null}
            </Button>
          </div>
        </div>
      </header>
      <Suspense fallback={null}>
        <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
      </Suspense>

      <ConfirmActionDialog
        open={signOutOpen}
        onOpenChange={setSignOutOpen}
        title="¿Cerrar sesión?"
        description="Vas a salir de tu cuenta en este dispositivo. Podés volver a ingresar cuando quieras con tu correo y contraseña."
        confirmLabel="Salir"
        confirmLoadingLabel="Cerrando…"
        confirmVariant="default"
        cancelLabel="Cancelar"
        onConfirm={executeSignOut}
      />
    </>
  );
}
