import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Layers, Sparkles } from "lucide-react";
import { CATEGORY_LABELS, PRODUCT_CATEGORIES, type ProductCategory } from "@/lib/constants";
import { PageHero } from "@/components/brand/page-hero";
import { PageShell } from "@/components/brand/page-shell";
import { ProductGrid } from "@/components/features/products/product-grid";
import { LoyaltyRedeemForm } from "@/components/features/loyalty/loyalty-redeem-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { fetchPublishedProducts } from "@/lib/catalog-api";
import { useAuth } from "@/contexts/auth-context";
import { loyaltyCartBarForFieles } from "@/lib/loyalty";
import type { ProductDTO } from "@/types/product";

function isProductCategory(s: string | undefined): s is ProductCategory {
  return s != null && PRODUCT_CATEGORIES.includes(s as ProductCategory);
}

export function ProductosPage() {
  const { user, status } = useAuth();
  const [searchParams] = useSearchParams();
  const search = searchParams.get("buscar") ?? undefined;
  const categoryParam = searchParams.get("categoria") ?? undefined;
  const loyaltyFilter = searchParams.get("filtro") === "fieles";
  const categoryFilter = isProductCategory(categoryParam) ? categoryParam : undefined;

  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [redeemModalOpen, setRedeemModalOpen] = useState(false);
  const loyaltyCartBar = useMemo(() => loyaltyCartBarForFieles(status, user), [status, user]);
  const showLoyaltyRedeemFab = loyaltyCartBar === "need-code" && user?.role !== "ADMIN";

  useEffect(() => {
    let cancelled = false;
    void fetchPublishedProducts({
      search,
      category: categoryFilter,
    }).then((r) => {
      if (cancelled) return;
      setProducts(r.products);
      setLoadError(r.loadError);
    });
    return () => {
      cancelled = true;
    };
  }, [search, categoryFilter]);

  const subtitle = search
    ? `Resultados para "${search}"`
    : loyaltyFilter
      ? "Catálogo unificado. Estás viendo el filtro de clientes fieles dentro de Productos."
      : "Un solo catálogo: impresoras y equipos, materiales, repuestos y clientes fieles. Tocá una tarjeta para ver ficha y consejos de impresión cuando estén disponibles.";

  const title =
    search ? `Búsqueda: ${search}` : categoryFilter ? CATEGORY_LABELS[categoryFilter] : "Productos";

  const kicker = search ? "Catálogo" : categoryFilter ? "Catálogo" : "Catálogo";

  return (
    <>
      <PageHero kicker={kicker} title={title} icon={Layers} description={subtitle} />
      {loyaltyFilter && loyaltyCartBar === "need-login" ? (
        <PageShell narrow className="border-b border-primary/10 pb-6">
          <div className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-center text-sm text-foreground">
            Estás viendo el filtro de clientes fieles. Para agregar al carrito, iniciá sesión y activá tu código.
          </div>
        </PageShell>
      ) : null}
      <ProductGrid
        products={products}
        showPageHeading={false}
        initialCategory={categoryFilter ?? (loyaltyFilter ? "LOYALTY" : undefined)}
        catalogLoadError={loadError}
        loyaltyCartBar={loyaltyCartBar}
      />
      {showLoyaltyRedeemFab ? (
        <>
          <div className="group fixed bottom-28 right-5 z-40 md:bottom-24 md:right-8">
            <span className="pointer-events-none absolute right-[calc(100%+0.5rem)] top-1/2 hidden -translate-y-1/2 whitespace-nowrap rounded-md bg-foreground px-3 py-1.5 text-xs font-medium text-background opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 md:block">
              Activar código
            </span>
            <Button
              type="button"
              onClick={() => setRedeemModalOpen(true)}
              className="h-14 w-14 rounded-full p-0 shadow-lg shadow-primary/30"
              aria-label="Activar código de cliente fiel"
            >
              <Sparkles className="h-6 w-6" />
            </Button>
          </div>

          <Dialog open={redeemModalOpen} onOpenChange={setRedeemModalOpen}>
            <DialogContent className="max-w-lg">
              <DialogTitle>Activar código de cliente fiel</DialogTitle>
              <LoyaltyRedeemForm />
            </DialogContent>
          </Dialog>
        </>
      ) : null}
    </>
  );
}
