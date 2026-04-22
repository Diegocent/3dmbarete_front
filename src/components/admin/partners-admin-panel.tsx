"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PartnerCompanyRow } from "@/types/models";
import { resolveProductImageSrc } from "@/lib/product-images";
import {
  adminCreatePartner,
  adminDeletePartner,
  adminFetchPartners,
  adminUpdatePartner,
  adminUploadFile,
} from "@/lib/admin-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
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

type Props = { initialPartners: PartnerCompanyRow[] };
type PartnerCompany = PartnerCompanyRow;

async function uploadPartnerImage(file: File): Promise<string> {
  return adminUploadFile(file, "image", "partners");
}

const emptyForm = {
  name: "",
  slug: "",
  description: "",
  location: "",
  contactPhone: "",
  websiteUrl: "",
  sortOrder: 0 as string | number,
  published: true,
};

export function PartnersAdminPanel({ initialPartners }: Props) {
  const [partners, setPartners] = useState(initialPartners);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imagePreviewBlob, setImagePreviewBlob] = useState<string | null>(null);
  const [pickedName, setPickedName] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const saveConfirmOpenRef = useRef(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [uploadBusy, setUploadBusy] = useState<string | null>(null);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  saveConfirmOpenRef.current = confirmSaveOpen;

  useEffect(() => {
    setPartners(initialPartners);
  }, [initialPartners]);

  const filtered = useMemo(() => {
    if (!search.trim()) return partners;
    const q = search.toLowerCase();
    return partners.filter((p) => p.name.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q));
  }, [partners, search]);

  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const openNew = () => {
    setEditingId(null);
    setForm(emptyForm);
    setImageUrl(null);
    setImagePreviewBlob((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setPickedName(null);
    setMsg(null);
    setModalOpen(true);
  };

  const openEdit = (p: PartnerCompany) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      slug: p.slug,
      description: p.description,
      location: p.location ?? "",
      contactPhone: p.contactPhone ?? "",
      websiteUrl: p.websiteUrl ?? "",
      sortOrder: p.sortOrder,
      published: p.published,
    });
    setImageUrl(p.imageUrl);
    setImagePreviewBlob((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setPickedName(null);
    setMsg(null);
    setModalOpen(true);
  };

  const onPickImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setPickedName(file.name);
    setMsg(null);
    const blob = URL.createObjectURL(file);
    setImagePreviewBlob((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return blob;
    });
    setUploadBusy(`Subiendo: ${file.name}`);
    try {
      const url = await uploadPartnerImage(file);
      setImageUrl(url);
    } catch (err) {
      const d = err instanceof Error ? err.message : "Error al subir imagen";
      setMsg(d);
      toast({ variant: "destructive", title: "Error al subir imagen", description: d });
    } finally {
      URL.revokeObjectURL(blob);
      setImagePreviewBlob(null);
      setUploadBusy(null);
      setPickedName(null);
    }
  };

  const requestSaveConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (!formRef.current?.reportValidity()) return;
    setConfirmSaveOpen(true);
  };

  const executeSave = async () => {
    const sort =
      typeof form.sortOrder === "string" ? parseInt(form.sortOrder, 10) || 0 : Number(form.sortOrder) || 0;
    const payload = {
      name: form.name,
      slug: form.slug,
      description: form.description,
      location: form.location,
      contactPhone: form.contactPhone,
      websiteUrl: form.websiteUrl,
      imageUrl: imageUrl ?? "",
      sortOrder: sort,
      published: form.published,
    };

    const res = editingId ? await adminUpdatePartner(editingId, payload) : await adminCreatePartner(payload);
    if (!res.ok) {
      const err = res.error ?? "Error";
      setMsg(err);
      toast({ variant: "destructive", title: "No se pudo guardar", description: err });
      throw new Error(err);
    }
    toast({
      variant: "success",
      title: editingId ? "Empresa actualizada" : "Empresa creada",
      description: `"${form.name.trim()}" quedó guardada.`,
    });
    setModalOpen(false);
    const fresh = await adminFetchPartners();
    setPartners(fresh);
  };

  const executeDelete = async () => {
    if (!deleteTarget) return;
    const { id, name } = deleteTarget;
    const res = await adminDeletePartner(id);
    if (!res.ok) {
      const err = res.error ?? "No se pudo eliminar";
      toast({ variant: "destructive", title: "No se pudo eliminar", description: err });
      throw new Error(err);
    }
    toast({ variant: "success", title: "Empresa eliminada", description: `"${name}" fue quitada del listado.` });
    setPartners((prev) => prev.filter((p) => p.id !== id));
  };

  const thumbSrc = (p: PartnerCompany) => resolveProductImageSrc(p.imageUrl?.trim() || null);

  return (
    <>
      <div className="relative z-20 rounded-xl border bg-card p-4 shadow-sm">
        <div className="flex flex-wrap items-end gap-4">
          <div className="grid min-w-[200px] flex-1 gap-1.5">
            <Label htmlFor="part-search" className="text-xs text-muted-foreground">
              Buscar
            </Label>
            <Input
              id="part-search"
              placeholder="Nombre o slug…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="ml-auto">
            <Button onClick={openNew}>+ Nueva empresa</Button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b bg-muted/50 text-muted-foreground">
            <tr>
              <th className="p-3">Imagen</th>
              <th className="p-3">Nombre</th>
              <th className="p-3">Orden</th>
              <th className="p-3">Estado</th>
              <th className="p-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {paged.map((p) => (
              <tr key={p.id} className="border-b last:border-0 transition-colors hover:bg-muted/30">
                <td className="p-3">
                  <div className="relative h-10 w-14 overflow-hidden rounded border bg-muted">
                    <img src={thumbSrc(p)} alt="" className="h-full w-full object-cover" />
                  </div>
                </td>
                <td className="p-3">
                  <p className="font-medium">{p.name}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{p.slug}</p>
                </td>
                <td className="p-3 font-mono text-xs">{p.sortOrder}</td>
                <td className="p-3">
                  {p.published ? (
                    <Badge variant="default" className="text-[10px]">
                      Publicado
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-[10px]">
                      Borrador
                    </Badge>
                  )}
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
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="p-8 text-center text-muted-foreground">
            {partners.length === 0
              ? "Sin empresas todavía. Agregá la primera con el botón de arriba."
              : "Ninguna coincide con la búsqueda."}
          </p>
        )}
        {filtered.length > 0 && (
          <TablePagination
            page={page}
            pageSize={pageSize}
            totalItems={filtered.length}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        )}
      </div>

      <Dialog
        open={modalOpen}
        onOpenChange={(open) => {
          if (!open && saveConfirmOpenRef.current) return;
          setModalOpen(open);
          if (!open) {
            setConfirmSaveOpen(false);
            setImagePreviewBlob((prev) => {
              if (prev) URL.revokeObjectURL(prev);
              return null;
            });
          }
        }}
        modal={false}
      >
        <DialogContent
          className="max-h-[90vh] max-w-lg overflow-y-auto"
          onOpenAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => {
            if (confirmSaveOpen) e.preventDefault();
          }}
          onEscapeKeyDown={(e) => {
            if (confirmSaveOpen) e.preventDefault();
          }}
        >
          <DialogHeader>
            <DialogTitle>{editingId ? "Editar empresa" : "Nueva empresa"}</DialogTitle>
            <DialogDescription>
              Una sola imagen (logo o foto). Para publicar en el sitio hace falta subirla. Podés guardar como borrador
              sin imagen.
            </DialogDescription>
          </DialogHeader>

          <form ref={formRef} onSubmit={requestSaveConfirm} className="space-y-4">
            {msg && <p className="text-sm font-medium text-destructive">{msg}</p>}
            {uploadBusy && <p className="text-sm text-muted-foreground">{uploadBusy}…</p>}

            <div className="grid gap-2">
              <Label htmlFor="pc-name">Nombre</Label>
              <Input
                id="pc-name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="pc-slug">Slug (identificador único)</Label>
              <Input
                id="pc-slug"
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                required
                placeholder="ej. fablab-central"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="pc-desc">Descripción</Label>
              <Textarea
                id="pc-desc"
                rows={4}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="pc-loc">Ubicación (opcional)</Label>
                <Input
                  id="pc-loc"
                  value={form.location}
                  onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                  placeholder="Ciudad, país"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="pc-phone">Teléfono / WhatsApp (opcional)</Label>
                <Input
                  id="pc-phone"
                  value={form.contactPhone}
                  onChange={(e) => setForm((f) => ({ ...f, contactPhone: e.target.value }))}
                  placeholder="+595 …"
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="pc-web">Sitio web (opcional)</Label>
              <Input
                id="pc-web"
                type="url"
                value={form.websiteUrl}
                onChange={(e) => setForm((f) => ({ ...f, websiteUrl: e.target.value }))}
                placeholder="https://…"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="pc-order">Orden en la página (menor = primero)</Label>
              <Input
                id="pc-order"
                type="number"
                min={0}
                max={99999}
                value={form.sortOrder}
                onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                id="pc-pub"
                type="checkbox"
                className="h-4 w-4 rounded border-input"
                checked={form.published}
                onChange={(e) => setForm((f) => ({ ...f, published: e.target.checked }))}
              />
              <Label htmlFor="pc-pub" className="font-normal">
                Publicado en /empresas
              </Label>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="pc-img">Imagen de la empresa (una sola)</Label>
              <p className="text-xs text-muted-foreground">
                Cualquier imagen común (JPEG/JPG, PNG, WebP, GIF). Máx. 5 MB. Vista previa al elegir.
              </p>
              <input
                ref={imageInputRef}
                id="pc-img"
                type="file"
                accept="image/*"
                disabled={!!uploadBusy}
                onChange={onPickImage}
                className="sr-only"
              />
              <div className="flex flex-wrap items-center gap-3">
                <Button type="button" variant="outline" disabled={!!uploadBusy} onClick={() => imageInputRef.current?.click()}>
                  Subir imagen…
                </Button>
                {pickedName ? <span className="text-sm text-muted-foreground">{pickedName}</span> : null}
              </div>
              {imagePreviewBlob || imageUrl ? (
                <div className="relative mt-2 aspect-[16/10] w-full max-w-xs overflow-hidden rounded-lg border bg-muted">
                  <img
                    src={imagePreviewBlob || resolveProductImageSrc(imageUrl)}
                    alt="Vista previa"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : null}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={!!uploadBusy}>
                Guardar
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmActionDialog
        open={confirmSaveOpen}
        onOpenChange={setConfirmSaveOpen}
        title={editingId ? "¿Guardar los cambios?" : "¿Crear esta empresa?"}
        description={
          editingId
            ? `Se actualizará "${form.name.trim() || "esta empresa"}" en el listado de /empresas.`
            : `Se agregará "${form.name.trim() || "la nueva empresa"}" al panel (visible en el sitio si está publicada y con imagen).`
        }
        confirmLabel={editingId ? "Guardar" : "Crear"}
        onConfirm={executeSave}
      />

      <ConfirmActionDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="¿Eliminar empresa?"
        description={
          deleteTarget
            ? `Vas a quitar "${deleteTarget.name}" del listado de empresas aliadas. Esta acción no se puede deshacer.`
            : ""
        }
        confirmLabel="Eliminar"
        onConfirm={executeDelete}
      />
    </>
  );
}
