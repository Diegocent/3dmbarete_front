"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { apiUrl } from "@/lib/api";
import { SOCIAL_LINKS } from "@/lib/social-links";
import { WhatsAppBrandIcon } from "@/components/layout/brand-social-icons";
import { BrandPanel } from "@/components/brand/brand-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/components/ui/use-toast";

export function ContactForm() {
  const [searchParams] = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [type, setType] = useState<"presupuesto" | "soporte" | "otro">("presupuesto");
  const [intendedUse, setIntendedUse] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const appliedFromQuery = useRef(false);

  const typeLabel: Record<typeof type, string> = {
    presupuesto: "Presupuesto",
    soporte: "Soporte",
    otro: "Otro",
  };
  const canContinueByWhatsApp = Boolean(
    name.trim() &&
      email.trim() &&
      city.trim() &&
      type.trim() &&
      message.trim() &&
      (type !== "presupuesto" || intendedUse.trim()),
  );
  const whatsappDisabled = loading;

  const whatsappPhone = (() => {
    const raw = SOCIAL_LINKS.whatsapp.trim();
    const waMatch = raw.match(/wa\.me\/([0-9]+)/i);
    if (waMatch?.[1]) return waMatch[1];
    const phoneParam = (() => {
      try {
        const u = new URL(raw);
        return u.searchParams.get("phone");
      } catch {
        return null;
      }
    })();
    return (phoneParam ?? "").replace(/\D/g, "");
  })();

  const whatsappHref = (() => {
    const fallback = whatsappPhone ? `https://api.whatsapp.com/send?phone=${whatsappPhone}` : SOCIAL_LINKS.whatsapp;
    if (!canContinueByWhatsApp) return fallback;
    const lines = [
      "Hola, continúo esta consulta desde el formulario web:",
      "",
      `Nombre: ${name.trim()}`,
      `Correo: ${email.trim()}`,
      `Teléfono: ${phone.trim() || "No indicado"}`,
      `Ciudad: ${city.trim()}`,
      `Tipo: ${typeLabel[type]}`,
      type === "presupuesto" ? `Tipo de uso: ${intendedUse.trim()}` : null,
      "",
      "Mensaje:",
      message.trim(),
    ].filter(Boolean);
    const text = encodeURIComponent(lines.join("\n"));
    if (!whatsappPhone) return `${fallback}${fallback.includes("?") ? "&" : "?"}text=${text}`;
    return `https://api.whatsapp.com/send?phone=${whatsappPhone}&text=${text}&type=phone_number&app_absent=0`;
  })();

  useEffect(() => {
    if (appliedFromQuery.current) return;
    const t = searchParams.get("tipo");
    const prod = searchParams.get("producto");
    if (t === "presupuesto" || t === "soporte" || t === "otro") {
      setType(t);
    }
    if (prod && prod.trim()) {
      const decoded = decodeURIComponent(prod.trim());
      appliedFromQuery.current = true;
      setMessage((prev) => {
        const prefix = `Solicitud de presupuesto — producto: «${decoded}».\n\n`;
        return prev.trim() ? `${prefix}${prev}` : prefix;
      });
    }
  }, [searchParams]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setLoading(true);
    try {
      const res = await fetch(apiUrl("/api/contact"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, type, message }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        const msg = data.error ?? "No se pudo enviar";
        setFeedback(msg);
        toast({ variant: "destructive", title: "Error al enviar", description: msg });
        return;
      }
      setFeedback("Enviado. Te responderemos pronto.");
      setMessage("");
      setName("");
      setEmail("");
      setPhone("");
      toast({ variant: "success", title: "Mensaje enviado", description: "Recibimos tu consulta. Te responderemos a la brevedad." });
    } catch {
      setFeedback("Error de red.");
      toast({ variant: "destructive", title: "Error de red", description: "No se pudo conectar. Intentá de nuevo." });
    } finally {
      setLoading(false);
    }
  };

  const handleWhatsAppClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (loading) {
      e.preventDefault();
      return;
    }
    const missing: string[] = [];
    if (!name.trim()) missing.push("nombre");
    if (!email.trim()) missing.push("correo");
    if (!city.trim()) missing.push("ciudad");
    if (!type.trim()) missing.push("tipo");
    if (type === "presupuesto" && !intendedUse.trim()) missing.push("tipo de uso");
    if (!message.trim()) missing.push("mensaje");

    if (missing.length > 0) {
      e.preventDefault();
      toast({
        variant: "destructive",
        title: "Faltan datos para WhatsApp",
        description: `Completá: ${missing.join(", ")}.`,
      });
    }
  };

  return (
    <BrandPanel className="mx-auto w-full max-w-lg shadow-md shadow-primary/[0.06]">
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="c-name">
            Nombre <span className="text-destructive">*</span>
          </Label>
          <Input id="c-name" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="c-email">
            Email <span className="text-destructive">*</span>
          </Label>
          <Input id="c-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="c-phone">Teléfono (opcional)</Label>
          <Input id="c-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="c-city">Ciudad</Label>
          <Input id="c-city" value={city} onChange={(e) => setCity(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>
            Tipo <span className="text-destructive">*</span>
          </Label>
          <Select value={type} onValueChange={(v) => setType(v as typeof type)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="presupuesto">Presupuesto</SelectItem>
              <SelectItem value="soporte">Soporte</SelectItem>
              <SelectItem value="otro">Otro</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {type === "presupuesto" ? (
          <div className="space-y-2">
            <Label htmlFor="c-intended-use">Tipo de uso o tipo de piezas que deseas imprimir</Label>
            <Input
              id="c-intended-use"
              value={intendedUse}
              onChange={(e) => setIntendedUse(e.target.value)}
              placeholder="Imprimir piezas, figuras, materos, etc"
              className="placeholder:text-muted-foreground/45"
            />
          </div>
        ) : null}
        <div className="space-y-2">
          <Label htmlFor="c-msg">
            Mensaje <span className="text-destructive">*</span>
          </Label>
          <Textarea id="c-msg" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} required />
        </div>
        {feedback ? <p className="text-sm text-primary">{feedback}</p> : null}
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button type="submit" className="w-full shadow-md shadow-primary/15" disabled={loading}>
            {loading ? "Enviando…" : "Enviar"}
          </Button>
          {whatsappDisabled ? (
            <Button type="button" variant="outline" className="w-full border-[#25D366]/40 text-[#1f8f49]" disabled>
              <WhatsAppBrandIcon className="mr-2 h-4 w-4 text-[#25D366]" />
              Seguir por WhatsApp
            </Button>
          ) : (
            <Button asChild type="button" variant="outline" className="w-full border-[#25D366]/40 text-[#1f8f49] hover:bg-[#25D366]/10">
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" onClick={handleWhatsAppClick}>
                <WhatsAppBrandIcon className="mr-2 h-4 w-4 text-[#25D366]" />
                Seguir por WhatsApp
              </a>
            </Button>
          )}
        </div>
      </form>
    </BrandPanel>
  );
}
