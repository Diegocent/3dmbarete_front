"use client";

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useCartStore } from "@/store/cart-store";
import { formatPricePYG } from "@/lib/format";
import { resolveProductImageSrc } from "@/lib/product-images";
import { apiFetch, readApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/use-toast";
import { ConfirmActionDialog } from "@/components/shared/confirm-action-dialog";

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
};

export function CartDrawer({ open, onOpenChange }: Props) {
  const { user } = useAuth();
  const lines = useCartStore((s) => s.lines);
  const setQty = useCartStore((s) => s.setQty);
  const removeLine = useCartStore((s) => s.removeLine);
  const clear = useCartStore((s) => s.clear);
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestAddress, setGuestAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<{ productId: string; name: string } | null>(null);

  const subtotal =
    lines.reduce((acc, l) => acc + (l.priceCents != null ? l.priceCents * l.qty : 0), 0) / 100;

  useEffect(() => {
    if (open) {
      setSuccess(false);
      setError(null);
    }
  }, [open]);

  useEffect(() => {
    if (!open || !user) return;
    setGuestEmail((prev) => prev || user.email || "");
    setGuestName((prev) => prev || (user.name ?? "") || "");
  }, [open, user]);

  const submit = async () => {
    setError(null);
    setSuccess(false);
    setLoading(true);
    try {
      const res = await apiFetch("/api/checkout", {
        method: "POST",
        body: JSON.stringify({
          guestName: guestName.trim() || undefined,
          guestEmail: guestEmail.trim() || undefined,
          guestPhone: guestPhone.trim() || undefined,
          guestAddress: guestAddress.trim() || undefined,
          notes,
          items: lines.map((l) => ({ productId: l.productId, name: l.name, qty: l.qty })),
        }),
      });
      const raw = await res.text();
      let data: { error?: string; expiresAt?: string } = {};
      if (raw) {
        try {
          data = JSON.parse(raw) as typeof data;
        } catch {
          const msg =
            res.status >= 500
              ? "El servidor respondió con un error. Verificá que la API esté en marcha."
              : `Respuesta inválida del servidor (código ${res.status}).`;
          setError(msg);
          toast({
            variant: "destructive",
            title: "Error del servidor",
            description: msg,
          });
          return;
        }
      }
      if (!res.ok) {
        const msg = data.error ?? (await readApiError(res));
        setError(msg);
        toast({ variant: "destructive", title: "Error al enviar pedido", description: msg });
        return;
      }
      clear();
      setGuestName("");
      setGuestEmail("");
      setGuestPhone("");
      setGuestAddress("");
      setNotes("");
      setSuccess(true);
      toast({
        variant: "success",
        title: "Solicitud recibida",
        description:
          "Gracias. Te vamos a contactar por los medios que dejaste para confirmar el pedido y coordinar el siguiente paso.",
      });
    } catch {
      setError("Error de red. Intentá de nuevo.");
      toast({ variant: "destructive", title: "Error de red", description: "No se pudo conectar. Intentá de nuevo." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex h-[100dvh] max-h-[100dvh] w-full flex-col gap-0 overflow-hidden border-l p-0 shadow-xl sm:max-w-md"
      >
        <SheetHeader className="shrink-0 space-y-0 border-b px-6 py-5 pr-14 text-left">
          <SheetTitle>Carrito</SheetTitle>
        </SheetHeader>

        <div
          className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-6 py-4 [-webkit-overflow-scrolling:touch]"
          style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom, 0px))" }}
        >
          {success ? (
            <div className="rounded-lg border border-emerald-600/35 bg-emerald-600/10 p-4 text-sm">
              <p className="font-medium text-emerald-800 dark:text-emerald-200">Solicitud recibida</p>
              <p className="mt-1 text-muted-foreground">
                Registramos tu pedido. En breve te contactamos por teléfono, WhatsApp o correo para confirmar disponibilidad y
                coordinar el pago o la entrega.
              </p>
              <Button type="button" className="mt-4 w-full" variant="outline" onClick={() => onOpenChange(false)}>
                Cerrar
              </Button>
            </div>
          ) : null}

          {!success && lines.length === 0 ? (
            <div className="flex flex-col gap-4">
              <p className="text-sm text-muted-foreground">No hay productos en el carrito.</p>
              <Button asChild variant="outline" className="w-full">
                <Link to="/productos" onClick={() => onOpenChange(false)}>
                  Ver productos
                </Link>
              </Button>
            </div>
          ) : null}

          {!success && lines.length > 0 ? (
            <div className="flex flex-col gap-4">
              <ul className="space-y-3">
                {lines.map((l) => {
                  const lineImg = resolveProductImageSrc(l.image);
                  return (
                    <li key={l.productId} className="flex gap-3 rounded-lg border p-3">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md bg-muted">
                        <img src={lineImg} alt="" className="h-full w-full object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{l.name}</p>
                        <p className="text-xs text-muted-foreground">{formatPricePYG(l.priceCents)}</p>
                        <div className="mt-2 flex items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() =>
                              l.qty <= 1 ? setRemoveTarget({ productId: l.productId, name: l.name }) : setQty(l.productId, l.qty - 1)
                            }
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-6 text-center text-sm tabular-nums">{l.qty}</span>
                          <Button type="button" variant="outline" size="icon" className="h-8 w-8" onClick={() => setQty(l.productId, l.qty + 1)}>
                            <Plus className="h-3 w-3" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="ml-auto h-8 w-8 text-destructive"
                            onClick={() => setRemoveTarget({ productId: l.productId, name: l.name })}
                            aria-label={`Quitar ${l.name} del carrito`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <Separator />

              <p className="text-sm text-muted-foreground">
                Subtotal estimado:{" "}
                <span className="font-medium text-foreground tabular-nums">
                  {subtotal > 0
                    ? new Intl.NumberFormat("es-PY", { style: "currency", currency: "PYG", maximumFractionDigits: 0 }).format(subtotal)
                    : "Consultar"}
                </span>
              </p>

              <div className="space-y-3 rounded-lg border border-primary/10 bg-muted/20 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-primary">Tus datos para el pedido</p>
                <div className="space-y-2">
                  <Label htmlFor="guest-name">Nombre y apellido</Label>
                  <Input
                    id="guest-name"
                    autoComplete="name"
                    placeholder="Ej. María López"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="guest-email">Email</Label>
                  <Input
                    id="guest-email"
                    type="email"
                    autoComplete="email"
                    placeholder="tu@correo.com"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="guest-phone">Teléfono / WhatsApp</Label>
                  <Input
                    id="guest-phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="Ej. 0981 000000"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="guest-address">Ciudad / dirección de entrega</Label>
                  <Textarea
                    id="guest-address"
                    rows={3}
                    placeholder="Barrio, ciudad o indicaciones de envío"
                    value={guestAddress}
                    onChange={(e) => setGuestAddress(e.target.value)}
                    className="min-h-[80px] resize-y"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="order-notes">Notas adicionales</Label>
                <Input id="order-notes" placeholder="Horario preferido, referencias, etc." value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>

              {error ? <p className="text-sm text-destructive">{error}</p> : null}

              <Button type="button" className="w-full" disabled={loading} onClick={submit}>
                {loading ? "Enviando…" : "Solicitar productos"}
              </Button>

              <p className="pb-2 text-center text-xs text-muted-foreground">
                Es una solicitud de cotización / pedido: no se descuenta stock automáticamente. Te contactamos para confirmar.
              </p>
            </div>
          ) : null}
        </div>
      </SheetContent>

      <ConfirmActionDialog
        open={!!removeTarget}
        onOpenChange={(o) => !o && setRemoveTarget(null)}
        title="¿Quitar del carrito?"
        description={
          removeTarget
            ? `Se va a quitar "${removeTarget.name}" de tu carrito. Podés volver a agregarlo desde el catálogo.`
            : ""
        }
        confirmLabel="Quitar"
        cancelLabel="Cancelar"
        confirmVariant="destructive"
        onConfirm={async () => {
          if (!removeTarget) return;
          removeLine(removeTarget.productId);
        }}
      />
    </Sheet>
  );
}
