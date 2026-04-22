"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { AdminProduct } from "@/types/models";
import { CATEGORY_LABELS, PRODUCT_CATEGORIES, type ProductCategory } from "@/lib/constants";
import { formatGuaraniesGrouped, formatProductPriceLabel, parseGuaraniesDigits } from "@/lib/format";
import { resolveProductImageSrc } from "@/lib/product-images";
import {
  adminCreateProduct,
  adminDeleteProduct,
  adminFetchProducts,
  adminUpdateProduct,
  adminUploadFile,
} from "@/lib/admin-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Combobox } from "@/components/ui/combobox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";
import { TablePagination } from "./table-pagination";
import { ConfirmActionDialog } from "@/components/shared/confirm-action-dialog";

const CATEGORY_OPTIONS = [
  { value: "ALL", label: "Todas las categorías" },
  ...PRODUCT_CATEGORIES.map((c) => ({ value: c, label: CATEGORY_LABELS[c] })),
];

const STATUS_OPTIONS = [
  { value: "ALL", label: "Todos los estados" },
  { value: "PUBLISHED", label: "Publicados" },
  { value: "DRAFT", label: "Borradores" },
  { value: "LOYALTY", label: "Solo fieles" },
  { value: "NO_STOCK", label: "Sin stock" },
];

type Props = { initialProducts: AdminProduct[] };
type Product = AdminProduct;

function parseImagesJson(s: string): string[] {
  try {
    const arr = JSON.parse(s) as unknown;
    if (!Array.isArray(arr)) return [];
    return arr.filter((x): x is string => typeof x === "string");
  } catch {
    return [];
  }
}

type ProductImageRow = { key: string; url: string; fileName: string; previewUrl?: string };

function rowKey(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

function imageRowFromUrl(url: string): ProductImageRow {
  if (url.startsWith("data:")) {
    const m = url.match(/^data:(image\/[^;]+);/i);
    return { key: rowKey(), url, fileName: m ? `Base64 (${m[1]})` : "Imagen base64" };
  }
  const seg = url.split("/").pop() ?? url;
  let fileName = seg;
  try {
    fileName = decodeURIComponent(seg);
  } catch {
    /* ignore */
  }
  return { key: url, url, fileName: fileName || "imagen" };
}

function imageRowsFromUrls(urls: string[]): ProductImageRow[] {
  return urls.map((u, i) => {
    const row = imageRowFromUrl(u);
    return { ...row, key: `saved-${i}-${row.key}` };
  });
}

function revokeRowPreview(row: ProductImageRow) {
  if (row.previewUrl) URL.revokeObjectURL(row.previewUrl);
}

function stripPreviewsKeepUploaded(rows: ProductImageRow[]): ProductImageRow[] {
  const out: ProductImageRow[] = [];
  for (const r of rows) {
    revokeRowPreview(r);
    const u = r.url.trim();
    if (u) out.push({ key: r.key, url: u, fileName: r.fileName });
  }
  return out;
}

async function uploadAdminFile(file: File): Promise<string> {
  return adminUploadFile(file, "image", "products");
}

/** Nombres de campos que puede devolver el API (`field` en JSON de error). */
const PRODUCT_FORM_FIELD_LABELS: Record<string, string> = {
  category: "Categoría",
  name: "Nombre",
  slug: "Slug (URL)",
  shortDesc: "Resumen corto",
  description: "Descripción completa",
  imagesJson: "Imágenes del producto",
  technicalTip: "Consejo técnico",
  priceCents: "Precio",
  stock: "Stock disponible",
  loyaltyOnly: "Solo clientes fieles",
  requestQuoteOnly: "Solo presupuesto",
  published: "Publicado",
};

/** `id` del control al que hacer scroll/focus cuando falla ese campo. */
const PRODUCT_FORM_SCROLL_IDS: Record<string, string> = {
  category: "modal-cat",
  name: "p-name",
  slug: "p-slug",
  shortDesc: "p-short",
  description: "p-desc",
  imagesJson: "p-images-section",
  technicalTip: "p-tip",
  priceCents: "p-price",
  stock: "p-stock",
  loyaltyOnly: "p-loyalty",
  requestQuoteOnly: "p-quote-only",
  published: "p-published",
};

function RequiredMark() {
  return (
    <span className="text-destructive" aria-hidden>
      *
    </span>
  );
}

const emptyForm = {
  category: "MATERIAL" as ProductCategory,
  name: "",
  slug: "",
  shortDesc: "",
  description: "",
  technicalTip: "",
  priceCents: "" as string | number,
  stock: 0 as string | number,
  loyaltyOnly: false,
  requestQuoteOnly: false,
  published: true,
};

export function ProductAdminPanel({ initialProducts }: Props) {
  const [products, setProducts] = useState(initialProducts);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [productImages, setProductImages] = useState<ProductImageRow[]>([]);
  const [pickedImageNamesHint, setPickedImageNamesHint] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const saveConfirmOpenRef = useRef(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<string, string>>>({});
  const [uploadBusy, setUploadBusy] = useState<string | null>(null);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState<string>("ALL");
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  saveConfirmOpenRef.current = confirmSaveOpen;

  useEffect(() => {
    setProducts(initialProducts);
  }, [initialProducts]);

  const filtered = useMemo(() => {
    let list = products;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q));
    }
    if (filterCat !== "ALL") list = list.filter((p) => p.category === filterCat);
    if (filterStatus === "PUBLISHED") list = list.filter((p) => p.published);
    else if (filterStatus === "DRAFT") list = list.filter((p) => !p.published);
    else if (filterStatus === "LOYALTY") list = list.filter((p) => p.loyaltyOnly);
    else if (filterStatus === "NO_STOCK") list = list.filter((p) => p.stock === 0);
    return list;
  }, [products, search, filterCat, filterStatus]);

  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const hasFilters = search || filterCat !== "ALL" || filterStatus !== "ALL";
  const resetFilters = () => { setSearch(""); setFilterCat("ALL"); setFilterStatus("ALL"); setPage(1); };

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const openNew = () => {
    setEditingId(null);
    setForm(emptyForm);
    setProductImages((prev) => {
      for (const r of prev) revokeRowPreview(r);
      return [];
    });
    setPickedImageNamesHint(null);
    setMsg(null);
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({
      category: p.category as ProductCategory,
      name: p.name,
      slug: p.slug,
      shortDesc: p.shortDesc,
      description: p.description,
      technicalTip: p.technicalTip ?? "",
      priceCents: p.priceCents != null ? p.priceCents / 100 : "",
      stock: p.stock,
      loyaltyOnly: p.loyaltyOnly,
      requestQuoteOnly: p.requestQuoteOnly ?? false,
      published: p.published,
    });
    setProductImages((prev) => {
      for (const r of prev) revokeRowPreview(r);
      return imageRowsFromUrls(parseImagesJson(p.imagesJson));
    });
    setPickedImageNamesHint(null);
    setMsg(null);
    setFieldErrors({});
    setModalOpen(true);
  };

  const onPickImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    const list = Array.from(files);
    setPickedImageNamesHint(list.map((f) => f.name).join(" · "));
    e.target.value = "";
    setMsg(null);
    clearFieldError("imagesJson");
    for (const file of list) {
      const key = rowKey();
      const previewUrl = URL.createObjectURL(file);
      setProductImages((prev) => [...prev, { key, url: "", fileName: file.name, previewUrl }]);
      setUploadBusy(`Subiendo: ${file.name}`);
      try {
        const url = await uploadAdminFile(file);
        setProductImages((prev) =>
          prev.map((r) => {
            if (r.key !== key) return r;
            if (r.previewUrl) URL.revokeObjectURL(r.previewUrl);
            return { key, url, fileName: file.name };
          }),
        );
      } catch (err) {
        setProductImages((prev) => {
          const row = prev.find((r) => r.key === key);
          if (row?.previewUrl) URL.revokeObjectURL(row.previewUrl);
          return prev.filter((r) => r.key !== key);
        });
        const d = err instanceof Error ? err.message : "Error al subir imagen";
        setMsg(d);
        toast({ variant: "destructive", title: "Error al subir imagen", description: d });
      } finally {
        setUploadBusy(null);
      }
    }
    setPickedImageNamesHint(null);
  };

  const requestSaveConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setFieldErrors({});
    if (!formRef.current?.reportValidity()) return;
    setConfirmSaveOpen(true);
  };

  const executeSave = async () => {
    const price =
      form.priceCents === "" || form.priceCents === undefined
        ? null
        : Math.round(Number(form.priceCents) * 100);
    const imagesJson = JSON.stringify(
      productImages.map((row) => row.url).filter((u) => typeof u === "string" && u.trim() !== ""),
    );
    const payload = {
      category: form.category,
      name: form.name,
      slug: form.slug,
      shortDesc: form.shortDesc,
      description: form.description,
      imagesJson,
      specsFileUrl: "",
      technicalTip: form.technicalTip || undefined,
      priceCents: Number.isFinite(Number(price)) ? price : null,
      stock: typeof form.stock === "string" ? parseInt(form.stock, 10) || 0 : form.stock,
      loyaltyOnly: form.loyaltyOnly,
      requestQuoteOnly: form.requestQuoteOnly,
      published: form.published,
    };

    const res = editingId ? await adminUpdateProduct(editingId, payload) : await adminCreateProduct(payload);
    if (!res.ok) {
      const err = res.error ?? "Error";
      const apiField = res.field;
      const nextErrors: Partial<Record<string, string>> = {};
      if (apiField) nextErrors[apiField] = err;
      setFieldErrors(nextErrors);
      const label = apiField ? (PRODUCT_FORM_FIELD_LABELS[apiField] ?? apiField) : null;
      const summary = label ? `${label}: ${err}` : err;
      setMsg(summary);
      toast({ variant: "destructive", title: "No se pudo guardar", description: summary });
      const scrollId = apiField ? PRODUCT_FORM_SCROLL_IDS[apiField] : undefined;
      if (scrollId) {
        window.requestAnimationFrame(() => {
          const el = document.getElementById(scrollId);
          el?.scrollIntoView({ behavior: "smooth", block: "center" });
          if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) {
            el.focus();
          } else {
            const focusable = el?.querySelector<HTMLElement>("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
            focusable?.focus();
          }
        });
      }
      throw new Error(err);
    }
    setFieldErrors({});
    toast({
      variant: "success",
      title: editingId ? "Producto actualizado" : "Producto creado",
      description: `"${form.name.trim()}" quedó guardado en el catálogo.`,
    });
    setModalOpen(false);
    const fresh = await adminFetchProducts();
    setProducts(fresh);
  };

  const executeDelete = async () => {
    if (!deleteTarget) return;
    const { id, name } = deleteTarget;
    const res = await adminDeleteProduct(id);
    if (!res.ok) {
      const err = res.error ?? "No se pudo eliminar";
      toast({ variant: "destructive", title: "No se pudo eliminar", description: err });
      throw new Error(err);
    }
    toast({ variant: "success", title: "Producto eliminado", description: `"${name}" fue quitado del catálogo.` });
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <>
      <div className="relative z-20 rounded-xl border bg-card p-4 shadow-sm">
        <div className="flex flex-wrap items-end gap-4">
          <div className="grid min-w-[200px] flex-1 gap-1.5">
            <Label htmlFor="prod-search" className="text-xs text-muted-foreground">Buscar producto</Label>
            <Input
              id="prod-search"
              placeholder="Nombre o slug…"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="prod-cat" className="text-xs text-muted-foreground">Categoría</Label>
            <Combobox
              id="prod-cat"
              options={CATEGORY_OPTIONS}
              value={filterCat}
              onValueChange={(v) => { setFilterCat(v); setPage(1); }}
              className="w-[200px]"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="prod-status" className="text-xs text-muted-foreground">Estado</Label>
            <Combobox
              id="prod-status"
              options={STATUS_OPTIONS}
              value={filterStatus}
              onValueChange={(v) => { setFilterStatus(v); setPage(1); }}
              className="w-[180px]"
            />
          </div>
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={resetFilters} className="mb-0.5">Limpiar filtros</Button>
          )}
          <div className="ml-auto">
            <Button onClick={openNew}>+ Nuevo producto</Button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="border-b bg-muted/50 text-muted-foreground">
            <tr>
              <th className="p-3">Imagen</th>
              <th className="p-3">Nombre</th>
              <th className="p-3">Categoría</th>
              <th className="p-3 text-right">Precio</th>
              <th className="p-3 text-right">Stock</th>
              <th className="p-3">Estado</th>
              <th className="p-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {paged.map((p) => {
              const imgs = parseImagesJson(p.imagesJson);
              const thumb = resolveProductImageSrc(imgs[0] ?? null);
              return (
                <tr key={p.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="p-3">
                    <div className="relative h-10 w-12 overflow-hidden rounded border bg-muted">
                      <img src={thumb} alt="" className="h-full w-full object-cover" />
                    </div>
                  </td>
                  <td className="p-3">
                    <p className="font-medium">{p.name}</p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{p.shortDesc}</p>
                  </td>
                  <td className="p-3">
                    <Badge variant="secondary">{CATEGORY_LABELS[p.category as ProductCategory]}</Badge>
                  </td>
                  <td className="p-3 text-right whitespace-nowrap font-mono text-xs">
                    {formatProductPriceLabel(p.priceCents, p.requestQuoteOnly)}
                  </td>
                  <td className="p-3 text-right font-mono">
                    <span className={p.stock === 0 ? "text-destructive font-semibold" : ""}>{p.stock}</span>
                  </td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {p.published ? (
                        <Badge variant="default" className="text-[10px]">Publicado</Badge>
                      ) : (
                        <Badge variant="outline" className="text-[10px]">Borrador</Badge>
                      )}
                      {p.loyaltyOnly && <Badge variant="secondary" className="text-[10px]">Fiel</Badge>}
                      {p.requestQuoteOnly && (
                        <Badge variant="outline" className="text-[10px] border-amber-500/40 text-amber-800 dark:text-amber-200">
                          Presupuesto
                        </Badge>
                      )}
                    </div>
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex justify-end gap-1.5">
                      <Button type="button" size="sm" variant="outline" onClick={() => openEdit(p)}>
                        Editar
                      </Button>
                      <Button type="button" size="sm" variant="destructive" onClick={() => setDeleteTarget({ id: p.id, name: p.name })}>
                        Eliminar
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="p-8 text-center text-muted-foreground">
            {products.length === 0 ? "Sin productos todavía. Creá el primero con el botón de arriba." : "No hay productos que coincidan con los filtros."}
          </p>
        )}
        {filtered.length > 0 && (
          <TablePagination page={page} pageSize={pageSize} totalItems={filtered.length} onPageChange={setPage} onPageSizeChange={setPageSize} />
        )}
      </div>

      <Dialog
        open={modalOpen}
        onOpenChange={(open) => {
          if (!open && saveConfirmOpenRef.current) return;
          setModalOpen(open);
          if (!open) {
            setConfirmSaveOpen(false);
            setProductImages((prev) => stripPreviewsKeepUploaded(prev));
          }
        }}
        modal={false}
      >
        <DialogContent
          className="max-h-[90vh] max-w-2xl overflow-y-auto"
          onOpenAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => {
            if (confirmSaveOpen) e.preventDefault();
          }}
          onEscapeKeyDown={(e) => {
            if (confirmSaveOpen) e.preventDefault();
          }}
        >
          <DialogHeader>
            <DialogTitle>{editingId ? "Editar producto" : "Nuevo producto"}</DialogTitle>
            <DialogDescription>
              {editingId ? "Modificá los campos y guardá los cambios." : "Completá los campos para agregar un producto al catálogo."}{" "}
              <span className="block pt-1 text-foreground">
                Los campos marcados con <RequiredMark /> son obligatorios (mínimos del catálogo).
              </span>
            </DialogDescription>
          </DialogHeader>

          <form ref={formRef} onSubmit={requestSaveConfirm} className="space-y-4">
            {msg && <p className="text-sm font-medium text-destructive">{msg}</p>}
            {uploadBusy && <p className="text-sm text-muted-foreground">Subiendo: {uploadBusy}…</p>}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="modal-cat">
                  Categoría <RequiredMark />
                </Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => {
                    clearFieldError("category");
                    setForm((f) => ({ ...f, category: v as ProductCategory }));
                  }}
                >
                  <SelectTrigger id="modal-cat" aria-invalid={!!fieldErrors.category} aria-describedby={fieldErrors.category ? "p-err-category" : undefined}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRODUCT_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>{CATEGORY_LABELS[c]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldErrors.category ? (
                  <p id="p-err-category" className="text-sm text-destructive" role="alert">
                    {fieldErrors.category}
                  </p>
                ) : null}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="p-name">
                  Nombre <RequiredMark />
                </Label>
                <Input
                  id="p-name"
                  value={form.name}
                  onChange={(e) => {
                    clearFieldError("name");
                    setForm((f) => ({ ...f, name: e.target.value }));
                  }}
                  required
                  minLength={2}
                  maxLength={120}
                  aria-invalid={!!fieldErrors.name}
                  aria-describedby={fieldErrors.name ? "p-err-name" : undefined}
                />
                {fieldErrors.name ? (
                  <p id="p-err-name" className="text-sm text-destructive" role="alert">
                    {fieldErrors.name}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="p-slug">
                  Slug (url) <RequiredMark />
                </Label>
                <Input
                  id="p-slug"
                  value={form.slug}
                  onChange={(e) => {
                    clearFieldError("slug");
                    setForm((f) => ({ ...f, slug: e.target.value }));
                  }}
                  required
                  minLength={2}
                  maxLength={120}
                  pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                  title="Solo minúsculas, números y guiones entre palabras. Ej.: impresora-dos"
                  aria-invalid={!!fieldErrors.slug}
                  aria-describedby={fieldErrors.slug ? "p-err-slug" : undefined}
                />
                {fieldErrors.slug ? (
                  <p id="p-err-slug" className="text-sm text-destructive" role="alert">
                    {fieldErrors.slug}
                  </p>
                ) : null}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="p-short">
                  Resumen corto <RequiredMark />
                </Label>
                <Input
                  id="p-short"
                  value={form.shortDesc}
                  onChange={(e) => {
                    clearFieldError("shortDesc");
                    setForm((f) => ({ ...f, shortDesc: e.target.value }));
                  }}
                  required
                  minLength={5}
                  maxLength={200}
                  aria-invalid={!!fieldErrors.shortDesc}
                  aria-describedby={fieldErrors.shortDesc ? "p-err-short" : undefined}
                />
                {fieldErrors.shortDesc ? (
                  <p id="p-err-short" className="text-sm text-destructive" role="alert">
                    {fieldErrors.shortDesc}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="p-desc">
                Descripción completa <RequiredMark />
              </Label>
              <Textarea
                id="p-desc"
                rows={4}
                value={form.description}
                onChange={(e) => {
                  clearFieldError("description");
                  setForm((f) => ({ ...f, description: e.target.value }));
                }}
                required
                minLength={10}
                maxLength={8000}
                aria-invalid={!!fieldErrors.description}
                aria-describedby={fieldErrors.description ? "p-err-desc" : undefined}
              />
              {fieldErrors.description ? (
                <p id="p-err-desc" className="text-sm text-destructive" role="alert">
                  {fieldErrors.description}
                </p>
              ) : null}
            </div>

            <div id="p-images-section" className="grid gap-2 scroll-mt-4">
              <Label htmlFor="p-images-input">Imágenes del producto</Label>
              <p className="text-xs text-muted-foreground">
                Cualquier imagen común (JPEG/JPG, PNG, WebP, GIF). Máx. 5 MB c/u. Se muestra una vista previa al elegir el archivo.
              </p>
              <input
                ref={imageInputRef}
                id="p-images-input"
                type="file"
                accept="image/*"
                multiple
                disabled={!!uploadBusy}
                onChange={onPickImages}
                className="sr-only"
              />
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={!!uploadBusy}
                  onClick={() => imageInputRef.current?.click()}
                >
                  Elegir imágenes…
                </Button>
                {pickedImageNamesHint ? (
                  <span className="text-sm text-foreground">
                    {pickedImageNamesHint.includes(" · ") ? "Archivos elegidos" : "Archivo elegido"}:{" "}
                    <span className="font-medium break-all">{pickedImageNamesHint}</span>
                  </span>
                ) : null}
              </div>
              {uploadBusy ? <p className="text-sm text-muted-foreground">{uploadBusy}</p> : null}
              {productImages.length > 0 && (
                <ul className="mt-2 flex flex-wrap gap-4">
                  {productImages.map((row, idx) => (
                    <li key={row.key} className="flex w-24 flex-col gap-1">
                      <div className="relative h-20 w-24 overflow-hidden rounded-lg border bg-muted">
                        <img
                          src={row.previewUrl || resolveProductImageSrc(row.url || null)}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          className="absolute right-0.5 top-0.5 h-6 px-1.5 text-[10px]"
                          onClick={() =>
                            setProductImages((prev) => {
                              const r = prev[idx];
                              if (r) revokeRowPreview(r);
                              return prev.filter((_, i) => i !== idx);
                            })
                          }
                        >
                          ×
                        </Button>
                      </div>
                      <span className="w-full truncate text-center text-[11px] leading-tight text-muted-foreground" title={row.fileName}>
                        {row.fileName}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {fieldErrors.imagesJson ? (
                <p id="p-err-images" className="text-sm text-destructive" role="alert">
                  {fieldErrors.imagesJson}
                </p>
              ) : null}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="p-tip">Consejo técnico</Label>
              <Textarea
                id="p-tip"
                rows={2}
                value={form.technicalTip}
                onChange={(e) => {
                  clearFieldError("technicalTip");
                  setForm((f) => ({ ...f, technicalTip: e.target.value }));
                }}
                aria-invalid={!!fieldErrors.technicalTip}
                aria-describedby={fieldErrors.technicalTip ? "p-err-tip" : undefined}
              />
              {fieldErrors.technicalTip ? (
                <p id="p-err-tip" className="text-sm text-destructive" role="alert">
                  {fieldErrors.technicalTip}
                </p>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="p-price">Precio (Gs., sin decimales)</Label>
                <Input
                  id="p-price"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="Ej. 850.000"
                  value={formatGuaraniesGrouped(form.priceCents === "" ? "" : Number(form.priceCents))}
                  onChange={(e) => {
                    clearFieldError("priceCents");
                    const v = parseGuaraniesDigits(e.target.value);
                    setForm((f) => ({ ...f, priceCents: v }));
                  }}
                  aria-invalid={!!fieldErrors.priceCents}
                  aria-describedby={fieldErrors.priceCents ? "p-err-price" : undefined}
                />
                {fieldErrors.priceCents ? (
                  <p id="p-err-price" className="text-sm text-destructive" role="alert">
                    {fieldErrors.priceCents}
                  </p>
                ) : null}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="p-stock">Stock disponible</Label>
                <Input
                  id="p-stock"
                  type="number"
                  min={0}
                  value={form.stock}
                  onChange={(e) => {
                    clearFieldError("stock");
                    setForm((f) => ({ ...f, stock: e.target.value }));
                  }}
                  aria-invalid={!!fieldErrors.stock}
                  aria-describedby={fieldErrors.stock ? "p-err-stock" : undefined}
                />
                {fieldErrors.stock ? (
                  <p id="p-err-stock" className="text-sm text-destructive" role="alert">
                    {fieldErrors.stock}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap gap-4">
              <label htmlFor="p-loyalty" className="flex items-center gap-2 text-sm">
                <input
                  id="p-loyalty"
                  type="checkbox"
                  checked={form.loyaltyOnly}
                  onChange={(e) => {
                    clearFieldError("loyaltyOnly");
                    setForm((f) => ({ ...f, loyaltyOnly: e.target.checked }));
                  }}
                  aria-invalid={!!fieldErrors.loyaltyOnly}
                  aria-describedby={fieldErrors.loyaltyOnly ? "p-err-loyalty" : undefined}
                />
                Solo clientes fieles
              </label>
              <label htmlFor="p-quote-only" className="flex max-w-[min(100%,22rem)] flex-col gap-1 text-sm sm:flex-row sm:items-center">
                <span className="flex items-center gap-2">
                  <input
                    id="p-quote-only"
                    type="checkbox"
                    checked={form.requestQuoteOnly}
                    onChange={(e) => {
                      clearFieldError("requestQuoteOnly");
                      setForm((f) => ({ ...f, requestQuoteOnly: e.target.checked }));
                    }}
                    aria-invalid={!!fieldErrors.requestQuoteOnly}
                    aria-describedby={fieldErrors.requestQuoteOnly ? "p-err-quote" : undefined}
                  />
                  Solo presupuesto (sin precio en tienda)
                </span>
                <span className="text-xs text-muted-foreground sm:ml-1">
                  Oculta el precio y muestra “Pedir presupuesto” con enlace al contacto.
                </span>
              </label>
              <label htmlFor="p-published" className="flex items-center gap-2 text-sm">
                <input
                  id="p-published"
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => {
                    clearFieldError("published");
                    setForm((f) => ({ ...f, published: e.target.checked }));
                  }}
                  aria-invalid={!!fieldErrors.published}
                  aria-describedby={fieldErrors.published ? "p-err-published" : undefined}
                />
                Publicado
              </label>
            </div>
            {(fieldErrors.loyaltyOnly || fieldErrors.requestQuoteOnly || fieldErrors.published) && (
              <div className="space-y-1 text-sm text-destructive" role="alert">
                {fieldErrors.loyaltyOnly ? <p id="p-err-loyalty">{fieldErrors.loyaltyOnly}</p> : null}
                {fieldErrors.requestQuoteOnly ? <p id="p-err-quote">{fieldErrors.requestQuoteOnly}</p> : null}
                {fieldErrors.published ? <p id="p-err-published">{fieldErrors.published}</p> : null}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancelar</Button>
              <Button type="submit">{editingId ? "Guardar cambios" : "Crear producto"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmActionDialog
        open={confirmSaveOpen}
        onOpenChange={setConfirmSaveOpen}
        title={editingId ? "¿Guardar los cambios del producto?" : "¿Crear este producto?"}
        description={
          editingId
            ? `Se actualizará "${form.name.trim() || "este producto"}" en el catálogo con los datos del formulario.`
            : `Se agregará "${form.name.trim() || "el nuevo producto"}" al catálogo público (según publicación y visibilidad).`
        }
        confirmLabel={editingId ? "Guardar cambios" : "Crear producto"}
        onConfirm={executeSave}
      />

      <ConfirmActionDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="¿Eliminar producto?"
        description={
          deleteTarget
            ? `Vas a eliminar "${deleteTarget.name}" de forma permanente. Esta acción no se puede deshacer.`
            : ""
        }
        confirmLabel="Eliminar"
        onConfirm={executeDelete}
      />
    </>
  );
}
