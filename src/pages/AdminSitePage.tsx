import { useEffect, useRef, useState } from "react";
import { AdminPageHeader } from "@/components/brand/admin-page-header";
import { adminFetchSiteConfig, adminPatchSiteConfig, adminUploadFile } from "@/lib/admin-api";
import { resolveProductImageSrc } from "@/lib/product-images";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";

export function AdminSitePage() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [heroUrl, setHeroUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void adminFetchSiteConfig()
      .then((c) => {
        if (!cancelled) setHeroUrl(c.heroImageUrl);
      })
      .catch(() => {
        if (!cancelled) toast({ variant: "destructive", title: "Error", description: "No se pudo cargar la configuración." });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const displaySrc = heroUrl?.trim() ? resolveProductImageSrc(heroUrl) : "/images/logo-color.png";

  const onPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const url = await adminUploadFile(file, "image", "site");
      setHeroUrl(url);
      toast({ variant: "success", title: "Imagen subida", description: "Guardá los cambios para aplicarla en la portada." });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error al subir";
      toast({ variant: "destructive", title: "Error al subir", description: msg });
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      const res = await adminPatchSiteConfig({ heroImageUrl: heroUrl ?? null });
      if (!res.ok) {
        toast({ variant: "destructive", title: "No se pudo guardar", description: res.error });
        return;
      }
      toast({ variant: "success", title: "Guardado", description: "La portada pública se actualizará al recargar el inicio." });
    } finally {
      setSaving(false);
    }
  };

  const resetDefault = () => {
    setHeroUrl(null);
  };

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Configuración del sitio"
        description="Imagen grande del inicio (hero). Si no definís una, se usa el logo por defecto."
      />

      {loading ? (
        <p className="text-sm text-muted-foreground">Cargando…</p>
      ) : (
        <div className="max-w-xl space-y-6 rounded-xl border bg-card p-6 shadow-sm">
          <div>
            <p className="text-sm font-medium text-foreground">Vista previa</p>
            <div className="mt-3 overflow-hidden rounded-xl border bg-muted/30 p-6">
              <img src={displaySrc} alt="Hero portada" className="mx-auto max-h-56 w-full object-contain" />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="sr-only"
              aria-hidden
              tabIndex={-1}
              disabled={uploading}
              onChange={onPick}
            />
            <Button
              type="button"
              variant="outline"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
            >
              {uploading ? "Subiendo…" : "Elegir imagen…"}
            </Button>
            <Button type="button" variant="ghost" onClick={resetDefault} disabled={uploading || heroUrl == null}>
              Usar logo por defecto
            </Button>
          </div>
          <Button type="button" onClick={save} disabled={saving}>
            {saving ? "Guardando…" : "Guardar cambios"}
          </Button>
        </div>
      )}
    </div>
  );
}
