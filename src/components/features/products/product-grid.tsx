"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { ArrowDownAZ, ArrowUpZA, ArrowUpDown, BookOpen, Check, Search, SortAsc, SortDesc, Star, X } from "lucide-react";
import type { ProductDTO } from "@/types/product";
import { CATEGORY_LABELS, SITE_CONTENT_MAX } from "@/lib/constants";
import { formatProductPriceLabel } from "@/lib/format";
import { resolveProductImageSrc } from "@/lib/product-images";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProductDetailModal, type LoyaltyCartBar } from "@/components/features/products/product-detail-modal";
import { TopBusyBar } from "@/components/ui/top-busy-bar";

const PAGE_SIZE = 9;

type SortOption = "newest" | "name-asc" | "name-desc" | "price-asc" | "price-desc";

const SORT_OPTIONS: { value: SortOption; label: string; icon: React.ReactNode }[] = [
  { value: "newest", label: "Más recientes", icon: null },
  { value: "name-asc", label: "Nombre A-Z", icon: <ArrowDownAZ className="h-3.5 w-3.5" /> },
  { value: "name-desc", label: "Nombre Z-A", icon: <ArrowUpZA className="h-3.5 w-3.5" /> },
  { value: "price-asc", label: "Precio menor a mayor", icon: <SortAsc className="h-3.5 w-3.5" /> },
  { value: "price-desc", label: "Precio mayor a menor", icon: <SortDesc className="h-3.5 w-3.5" /> },
];

type Props = {
  products: ProductDTO[];
  filterCategory?: ProductDTO["category"];
  initialCategory?: string;
  title?: string;
  showPageHeading?: boolean;
  catalogLoadError?: boolean;
  /** Página clientes fieles: control de carrito según sesión y código. */
  loyaltyCartBar?: LoyaltyCartBar;
};

export function ProductGrid({
  products,
  filterCategory,
  initialCategory,
  title = "Productos",
  showPageHeading = true,
  catalogLoadError = false,
  loyaltyCartBar = "off",
}: Props) {
  const [tab, setTab] = useState<string>(filterCategory ?? initialCategory ?? "ALL");
  const [selected, setSelected] = useState<ProductDTO | null>(null);
  const [open, setOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [localSearch, setLocalSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("newest");
  const [isFilterPending, startFilterTransition] = useTransition();

  useEffect(() => {
    setSelected((prev) => {
      if (!prev) return null;
      const fresh = products.find((p) => p.id === prev.id);
      return fresh ?? null;
    });
  }, [products]);

  useEffect(() => {
    if (!selected && open) setOpen(false);
  }, [selected, open]);

  const categoryFiltered = useMemo(() => {
    if (filterCategory) return products.filter((p) => p.category === filterCategory);
    if (tab === "ALL") return products;
    if (tab === "LOYALTY") return products.filter((p) => p.loyaltyOnly);
    return products.filter((p) => p.category === tab);
  }, [products, tab, filterCategory]);

  const searchedAndSorted = useMemo(() => {
    let items = categoryFiltered;

    if (localSearch.trim().length >= 2) {
      const q = localSearch.trim().toLowerCase();
      items = items.filter((p) => p.name.toLowerCase().includes(q));
    }

    switch (sort) {
      case "name-asc":
        items = [...items].sort((a, b) => a.name.localeCompare(b.name, "es"));
        break;
      case "name-desc":
        items = [...items].sort((a, b) => b.name.localeCompare(a.name, "es"));
        break;
      case "price-asc":
        items = [...items].sort((a, b) => {
          const pa = a.priceCents;
          const pb = b.priceCents;
          if (pa == null && pb == null) return 0;
          if (pa == null) return 1;
          if (pb == null) return -1;
          return pa - pb;
        });
        break;
      case "price-desc":
        items = [...items].sort((a, b) => {
          const pa = a.priceCents;
          const pb = b.priceCents;
          if (pa == null && pb == null) return 0;
          if (pa == null) return 1;
          if (pb == null) return -1;
          return pb - pa;
        });
        break;
      default:
        break;
    }

    return items;
  }, [categoryFiltered, localSearch, sort]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [tab, filterCategory, localSearch, sort]);

  useEffect(() => {
    if (filterCategory) return;
    if (initialCategory && ["MAQUINA", "MATERIAL", "REPUESTO", "LOYALTY"].includes(initialCategory)) {
      setTab(initialCategory);
    } else if (!initialCategory) {
      setTab("ALL");
    }
  }, [initialCategory, filterCategory]);

  const visible = useMemo(() => searchedAndSorted.slice(0, visibleCount), [searchedAndSorted, visibleCount]);
  const hasMore = visibleCount < searchedAndSorted.length;

  const openProduct = (p: ProductDTO) => {
    setSelected(p);
    setOpen(true);
  };

  useEffect(() => {
    const applyHash = () => {
      const h = window.location.hash.replace(/^#/, "");
      startFilterTransition(() => {
        if (h === "materiales") setTab("MATERIAL");
        if (h === "repuestos") setTab("REPUESTO");
        if (h === "maquinas") setTab("MAQUINA");
        if (h === "fieles") setTab("LOYALTY");
      });
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  return (
    <div className={cn(SITE_CONTENT_MAX, showPageHeading ? "py-10" : "pb-12 pt-4")}>
      <TopBusyBar show={isFilterPending} />
      {showPageHeading ? (
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
            <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">
              Tocá una tarjeta para abrir la ficha: imágenes, descripción y consejos de impresión cuando estén disponibles
              — buenas prácticas de páginas de producto, sin recargar la vista.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-primary/15 bg-primary/5 px-4 py-3 text-sm text-primary">
            <BookOpen className="h-5 w-5 shrink-0" aria-hidden />
            <span className="font-medium leading-snug">Tip: los productos con consejo técnico muestran la etiqueta &quot;Consejo incluido&quot;.</span>
          </div>
        </div>
      ) : null}

      {catalogLoadError ? (
        <div
          className="rounded-xl border border-border bg-muted/30 px-6 py-12 text-center"
          role="status"
          aria-live="polite"
        >
          <p className="text-base font-medium text-foreground">No se encontraron resultados</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Hubo un error interno al cargar el catálogo. Intentá recargar la página en unos minutos.
          </p>
        </div>
      ) : !filterCategory ? (
        <div id="catalogo" className="mb-8 space-y-4 scroll-mt-24">
          <Tabs value={tab} onValueChange={(v) => startFilterTransition(() => setTab(v))}>
            <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1.5 bg-muted/50 p-1.5">
              <TabsTrigger
                value="ALL"
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm"
              >
                Todos
              </TabsTrigger>
              <TabsTrigger
                value="MAQUINA"
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm"
              >
                {CATEGORY_LABELS.MAQUINA}
              </TabsTrigger>
              <TabsTrigger
                value="MATERIAL"
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm"
              >
                {CATEGORY_LABELS.MATERIAL}
              </TabsTrigger>
              <TabsTrigger
                value="REPUESTO"
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm"
              >
                {CATEGORY_LABELS.REPUESTO}
              </TabsTrigger>
              <TabsTrigger
                value="LOYALTY"
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm"
              >
                <Star className="mr-1 h-3.5 w-3.5" />
                Clientes fieles
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <FilterSortBar
            search={localSearch}
            onSearchChange={setLocalSearch}
            sort={sort}
            onSortChange={(v) => startFilterTransition(() => setSort(v))}
            resultCount={searchedAndSorted.length}
          />

          <ProductCards items={visible} onOpen={openProduct} />
          {hasMore && <LoadMoreSentinel onVisible={() => setVisibleCount((c) => c + PAGE_SIZE)} />}
          {!hasMore && searchedAndSorted.length > PAGE_SIZE && (
            <p className="text-center text-sm text-muted-foreground">Mostrando todos los {searchedAndSorted.length} productos.</p>
          )}
          {searchedAndSorted.length === 0 && localSearch.trim().length >= 2 && (
            <p className="py-8 text-center text-sm text-muted-foreground">No se encontraron productos para &quot;{localSearch.trim()}&quot;.</p>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <FilterSortBar
            search={localSearch}
            onSearchChange={setLocalSearch}
            sort={sort}
            onSortChange={(v) => startFilterTransition(() => setSort(v))}
            resultCount={searchedAndSorted.length}
          />
          <ProductCards items={visible} onOpen={openProduct} />
          {hasMore && <LoadMoreSentinel onVisible={() => setVisibleCount((c) => c + PAGE_SIZE)} />}
        </div>
      )}

      <ProductDetailModal product={selected} open={open} onOpenChange={setOpen} loyaltyCartBar={loyaltyCartBar} />
    </div>
  );
}

function FilterSortBar({
  search,
  onSearchChange,
  sort,
  onSortChange,
  resultCount,
}: {
  search: string;
  onSearchChange: (v: string) => void;
  sort: SortOption;
  onSortChange: (v: SortOption) => void;
  resultCount: number;
}) {
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) setSortOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const activeLabel = SORT_OPTIONS.find((o) => o.value === sort)?.label ?? "Ordenar";

  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-card/80 p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Filtrar productos..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9 pr-8"
        />
        {search.length > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 h-6 w-6 -translate-y-1/2"
            onClick={() => onSearchChange("")}
          >
            <X className="h-3 w-3" />
          </Button>
        )}
      </div>

      <div className="flex items-center gap-3">
        <span className="text-xs text-muted-foreground whitespace-nowrap">{resultCount} producto{resultCount !== 1 ? "s" : ""}</span>

        <div ref={sortRef} className="relative">
          <Button
            variant="outline"
            size="sm"
            className="h-9 gap-2 text-sm"
            onClick={() => setSortOpen((v) => !v)}
          >
            <ArrowUpDown className="h-4 w-4" />
            <span className="hidden sm:inline">Ordenar:</span> {activeLabel}
          </Button>

          {sortOpen && (
            <ul className="absolute right-0 top-full z-50 mt-1 w-56 overflow-hidden rounded-lg border bg-popover py-1 shadow-lg" style={{ backgroundColor: "hsl(var(--popover))" }}>
              {SORT_OPTIONS.map((opt) => (
                <li key={opt.value}>
                  <button
                    type="button"
                    className={cn(
                      "flex w-full items-center gap-2 px-3 py-2 text-sm transition-colors hover:bg-accent",
                      sort === opt.value && "font-medium text-primary",
                    )}
                    onClick={() => {
                      onSortChange(opt.value);
                      setSortOpen(false);
                    }}
                  >
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center">
                      {sort === opt.value ? <Check className="h-3.5 w-3.5" /> : opt.icon}
                    </span>
                    {opt.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function LoadMoreSentinel({ onVisible }: { onVisible: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const onVisibleRef = useRef(onVisible);
  onVisibleRef.current = onVisible;

  const handleIntersect = useCallback((entries: IntersectionObserverEntry[]) => {
    if (entries[0]?.isIntersecting) {
      onVisibleRef.current();
    }
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(handleIntersect, {
      rootMargin: "200px",
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [handleIntersect]);

  return (
    <div ref={ref} className="flex justify-center py-8">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
        Cargando más productos…
      </div>
    </div>
  );
}

function ProductCards({ items, onOpen }: { items: ProductDTO[]; onOpen: (p: ProductDTO) => void }) {
  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">No hay productos en esta categoría por ahora.</p>;
  }
  return (
    <ul className="grid auto-rows-fr gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((p) => {
        const img = resolveProductImageSrc(p.images[0]);
        return (
          <li key={p.id} className="flex min-h-0">
            <div
              role="button"
              tabIndex={0}
              data-testid={`product-card-${p.id}`}
              onClick={() => onOpen(p)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onOpen(p);
                }
              }}
              className={cn(
                "group flex h-full min-h-0 w-full cursor-pointer flex-col overflow-hidden rounded-xl border border-border/90 bg-card text-left shadow-sm ring-0 transition duration-300",
                "hover:-translate-y-1 hover:border-primary/35 hover:shadow-lg hover:shadow-primary/5",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              )}
            >
              <div className="relative aspect-[4/3] w-full shrink-0 bg-white">
                {p.loyaltyOnly ? (
                  <span className="absolute right-2 top-2 z-10 flex items-center gap-0.5 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary-foreground shadow-sm">
                    <Star className="h-3 w-3" aria-hidden />
                    Fieles
                  </span>
                ) : null}
                <img
                  src={img}
                  alt={p.name}
                  className="absolute inset-0 h-full w-full object-contain p-2 transition duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="flex min-h-0 flex-1 flex-col gap-2 p-4">
                <div className="flex min-h-[3.25rem] flex-wrap content-start gap-1.5">
                  <Badge variant="secondary" className="w-fit font-medium">
                    {CATEGORY_LABELS[p.category]}
                  </Badge>
                  {p.technicalTip ? (
                    <Badge variant="outline" className="border-primary/30 text-xs text-primary">
                      Consejo incluido
                    </Badge>
                  ) : null}
                </div>
                <span className="line-clamp-2 min-h-[3rem] font-semibold leading-snug group-hover:text-primary">
                  {p.name}
                </span>
                <span className="line-clamp-2 min-h-[2.625rem] text-sm leading-5 text-muted-foreground">
                  {p.shortDesc}
                </span>
                <span className="text-sm font-medium text-primary tabular-nums">
                  {formatProductPriceLabel(p.priceCents, p.requestQuoteOnly)}
                </span>
                {p.stock > 0 ? (
                  <span className="text-xs text-muted-foreground tabular-nums">Stock: {p.stock}</span>
                ) : (
                  <span className="text-xs font-medium text-destructive">Sin stock</span>
                )}
                <span className="mt-auto inline-flex h-9 w-full shrink-0 items-center justify-center rounded-md border border-input bg-background px-3 text-sm font-medium">
                  Ver detalle
                </span>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
