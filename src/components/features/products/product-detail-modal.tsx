"use client";

import { type MouseEvent, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, Maximize2, Minimize2, Search, ShoppingCart, ZoomIn, ZoomOut } from "lucide-react";
import type { ProductDTO } from "@/types/product";
import { CATEGORY_LABELS } from "@/lib/constants";
import { formatProductPriceLabel } from "@/lib/format";
import { resolveProductImageSrc } from "@/lib/product-images";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { useCartStore } from "@/store/cart-store";
import { toast } from "@/components/ui/use-toast";

export type LoyaltyCartBar = "off" | "loading" | "need-login" | "need-code" | "ok";

type Props = {
  product: ProductDTO | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  /** Solo página clientes fieles: controla si se puede agregar al carrito. */
  loyaltyCartBar?: LoyaltyCartBar;
};

const DESC_COLLAPSE_AT = 320;

export function ProductDetailModal({ product, open, onOpenChange, loyaltyCartBar = "off" }: Props) {
  const [fullscreen, setFullscreen] = useState(false);
  const [imgIdx, setImgIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 50, y: 50 });
  const addLine = useCartStore((s) => s.addLine);

  if (!product) return null;

  const images = product.images.length
    ? product.images.map((s) => resolveProductImageSrc(s))
    : [resolveProductImageSrc(undefined)];
  const mainSrc = images[Math.min(imgIdx, images.length - 1)] ?? resolveProductImageSrc(undefined);
  const longDescription = product.description.length > DESC_COLLAPSE_AT;

  const quoteHref = `/contacto?tipo=presupuesto&producto=${encodeURIComponent(product.name)}`;
  const hasFinePointer =
    typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const loyaltyLocked =
    product.loyaltyOnly &&
    loyaltyCartBar !== "off" &&
    (loyaltyCartBar === "need-login" || loyaltyCartBar === "need-code" || loyaltyCartBar === "loading");

  const handleAdd = () => {
    if (product.requestQuoteOnly) return;
    if (loyaltyLocked) return;
    if (product.stock <= 0) {
      toast({ variant: "destructive", title: "Sin stock", description: `"${product.name}" no tiene stock disponible.` });
      return;
    }
    addLine({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      image: mainSrc,
      priceCents: product.priceCents,
      qty: 1,
    });
    toast({ variant: "success", title: "Agregado al carrito", description: `"${product.name}" fue agregado.` });
  };

  const openLightbox = (idx: number) => {
    setImgIdx(idx);
    setZoom(1);
    setPan({ x: 50, y: 50 });
    setLightboxOpen(true);
  };

  const changeZoom = (delta: number) => {
    setZoom((z) => Math.min(3, Math.max(1, Number((z + delta).toFixed(2)))));
  };

  const zoomInStep = () => {
    setZoom((z) => Math.min(3, Math.max(1, Number((z + 0.25).toFixed(2)))));
  };

  const handlePanByPointer = (e: MouseEvent<HTMLDivElement>) => {
    if (zoom <= 1) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPan({
      x: Math.min(100, Math.max(0, x)),
      y: Math.min(100, Math.max(0, y)),
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) {
          setFullscreen(false);
          setLightboxOpen(false);
          setZoom(1);
        }
        onOpenChange(v);
      }}
    >
      <DialogContent
        className={cn(
          "max-h-[90vh] overflow-y-auto sm:max-w-2xl",
          fullscreen &&
            "left-0 top-0 flex h-[100dvh] max-h-[100dvh] w-full max-w-none translate-x-0 translate-y-0 flex-col rounded-none sm:left-0 sm:top-0 sm:translate-x-0 sm:translate-y-0",
        )}
      >
        <DialogHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pr-10">
          <div>
            <Badge variant="secondary" className="mb-2">
              {CATEGORY_LABELS[product.category]}
            </Badge>
            <DialogTitle className="text-xl sm:text-2xl">{product.name}</DialogTitle>
            <DialogDescription className="mt-2 text-left text-sm text-muted-foreground">{product.shortDesc}</DialogDescription>
            <p className="mt-2 text-lg font-bold text-primary">
              {formatProductPriceLabel(product.priceCents, product.requestQuoteOnly)}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="shrink-0"
            aria-label={fullscreen ? "Salir de pantalla completa" : "Ver en pantalla completa"}
            onClick={() => setFullscreen((f) => !f)}
          >
            {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>
        </DialogHeader>

        <div className={cn("grid gap-6", fullscreen ? "lg:grid-cols-2" : "md:grid-cols-2")}>
          <div className="space-y-3">
            <div className="relative aspect-square overflow-hidden rounded-lg border border-primary/10 bg-muted shadow-inner">
              <button
                type="button"
                onClick={() => openLightbox(imgIdx)}
                className="group absolute inset-0 cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                aria-label="Ampliar imagen del producto"
              >
                <img
                  key={mainSrc}
                  src={mainSrc}
                  alt={product.name}
                  className="absolute inset-0 h-full w-full object-cover transition-opacity duration-200"
                />
                <span className="pointer-events-none absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-md bg-background/85 px-2 py-1 text-xs text-muted-foreground opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
                  <Search className="h-3.5 w-3.5" />
                  Ampliar
                </span>
              </button>
            </div>
            {images.length > 1 ? (
              <div className="flex flex-wrap gap-2">
                {images.map((src, i) => (
                  <button
                    key={src + i}
                    type="button"
                    onClick={() => setImgIdx(i)}
                    className={cn(
                      "group relative h-14 w-14 overflow-hidden rounded-md border-2 transition-opacity",
                      i === imgIdx ? "border-primary opacity-100" : "border-transparent opacity-75 hover:opacity-100",
                    )}
                    onDoubleClick={() => openLightbox(i)}
                    title="Doble clic para ampliar"
                  >
                    <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="space-y-4 text-sm leading-relaxed">
            <Separator />
            <div>
              <h4 className="mb-2 font-semibold">Descripción</h4>
              {longDescription ? (
                <details className="group rounded-lg border border-border/80 bg-muted/20 p-3 open:bg-muted/30">
                  <summary className="cursor-pointer list-none font-medium text-foreground outline-none marker:hidden [&::-webkit-details-marker]:hidden">
                    <span className="flex items-center justify-between gap-2">
                      Ver descripción completa
                      <span className="text-xs font-normal text-muted-foreground group-open:hidden">Abrir</span>
                      <span className="hidden text-xs font-normal text-muted-foreground group-open:inline">Cerrar</span>
                    </span>
                  </summary>
                  <p className="mt-3 whitespace-pre-wrap text-muted-foreground">{product.description}</p>
                </details>
              ) : (
                <p className="whitespace-pre-wrap text-muted-foreground">{product.description}</p>
              )}
            </div>
            {product.technicalTip ? (
              <div className="rounded-xl border border-primary/25 bg-gradient-to-br from-primary/8 to-transparent p-4">
                <h4 className="mb-2 flex items-center gap-2 font-semibold text-primary">
                  Consejo técnico
                  <Badge className="text-[10px]">Educación</Badge>
                </h4>
                <p className="whitespace-pre-wrap text-sm text-foreground/90">{product.technicalTip}</p>
              </div>
            ) : null}

            {product.requestQuoteOnly ? (
              <Button className="h-11 w-full gap-2 shadow-md shadow-primary/15" asChild type="button">
                <Link to={quoteHref}>Pedir presupuesto</Link>
              </Button>
            ) : loyaltyCartBar === "loading" ? (
              <Button className="h-11 w-full" type="button" disabled>
                Cargando sesión…
              </Button>
            ) : loyaltyCartBar === "need-login" && product.loyaltyOnly ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-primary/25 bg-primary/5 p-4">
                  <p className="text-sm font-semibold text-primary">Acceso para clientes fieles</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Para agregar este producto al carrito iniciá sesión y activá tu código de cliente fiel.
                  </p>
                </div>
                <Button className="h-11 w-full" asChild type="button">
                  <Link to="/login?callbackUrl=%2Fproductos%3Ffiltro%3Dfieles">Iniciar sesión</Link>
                </Button>
              </div>
            ) : loyaltyCartBar === "need-code" && product.loyaltyOnly ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-amber-950 dark:text-amber-100">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" />
                    <p className="text-sm font-semibold">Atención: falta activar tu código</p>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-amber-900/90 dark:text-amber-100/90">
                    Tu sesión está iniciada, pero todavía no tenés un código de cliente fiel activo. Usá el botón flotante con
                    el ícono de estrella/brillo a la derecha para abrir el modal &quot;Activar código&quot; y cargar tu código.
                  </p>
                </div>
              </div>
            ) : (
              <Button className="h-11 w-full gap-2 shadow-md shadow-primary/15" type="button" onClick={handleAdd}>
                <ShoppingCart className="h-4 w-4" />
                Agregar al carrito
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent
          className={cn(
            "left-1/2 top-1/2 z-50 flex max-h-[min(calc(100dvh-1rem),calc(100svh-1rem))] w-[min(calc(100vw-1rem),100dvw)] max-w-none translate-x-[-50%] translate-y-[-50%] flex-col gap-0 overflow-hidden border-0 bg-zinc-950/95 p-0 shadow-2xl sm:w-[min(calc(100vw-1.5rem),100dvw)]",
            "rounded-lg data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-0 data-[state=closed]:slide-out-to-top-0 data-[state=open]:slide-in-from-left-0 data-[state=open]:slide-in-from-top-0",
            "[&>button]:right-3 [&>button]:top-3 [&>button]:z-[80] [&>button]:rounded-md [&>button]:border [&>button]:border-white/30 [&>button]:bg-zinc-900/90 [&>button]:text-zinc-100 [&>button]:shadow-md [&>button]:hover:bg-zinc-800/95 [&>button]:hover:text-white [&>button]:ring-offset-zinc-950",
          )}
        >
          <DialogTitle className="sr-only">Imagen ampliada — {product.name}</DialogTitle>
          <div className="pointer-events-none absolute left-3 top-3 z-[70] flex items-center gap-2">
            <Button
              type="button"
              size="icon"
              variant="secondary"
              className="pointer-events-auto h-8 w-8 border border-white/30 bg-zinc-900/85 text-white shadow-md hover:bg-zinc-800/95"
              onClick={() => changeZoom(-0.25)}
              disabled={zoom <= 1}
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="secondary"
              className="pointer-events-auto h-8 w-8 border border-white/30 bg-zinc-900/85 text-white shadow-md hover:bg-zinc-800/95"
              onClick={() => setZoom(1)}
              disabled={zoom === 1}
            >
              <Search className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="secondary"
              className="pointer-events-auto h-8 w-8 border border-white/30 bg-zinc-900/85 text-white shadow-md hover:bg-zinc-800/95"
              onClick={() => changeZoom(0.25)}
              disabled={zoom >= 3}
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
            <span className="rounded border border-white/30 bg-zinc-900/85 px-2 py-1 text-xs text-white shadow-md">
              {Math.round(zoom * 100)}%
            </span>
          </div>
          <div
            className={cn(
              "box-border flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden px-2 pb-2 pt-11 sm:px-4 sm:pb-4 sm:pt-14",
              hasFinePointer ? (zoom > 1 ? "cursor-move" : "cursor-zoom-in") : "",
            )}
            onMouseMove={hasFinePointer ? handlePanByPointer : undefined}
            onMouseLeave={hasFinePointer ? () => zoom > 1 && setPan({ x: 50, y: 50 }) : undefined}
            onClick={hasFinePointer ? zoomInStep : undefined}
            onContextMenu={(e) => {
              if (!hasFinePointer) return;
              e.preventDefault();
              changeZoom(-0.25);
            }}
            title={hasFinePointer ? "Clic: acercar · Clic derecho: alejar" : undefined}
          >
            <img
              src={mainSrc}
              alt={product.name}
              className="box-border h-auto max-h-[min(calc(100dvh-4.5rem),calc(100svh-4.5rem))] w-auto max-w-[min(calc(100vw-1.5rem),96dvw)] object-contain transition-transform duration-150"
              style={{ transform: `scale(${zoom})`, transformOrigin: `${pan.x}% ${pan.y}%` }}
            />
          </div>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}
