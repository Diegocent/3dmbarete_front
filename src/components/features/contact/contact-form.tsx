"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { apiUrl } from "@/lib/api";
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
  const [type, setType] = useState<"presupuesto" | "soporte" | "otro">("presupuesto");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const appliedFromQuery = useRef(false);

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

  return (
    <BrandPanel className="mx-auto w-full max-w-lg shadow-md shadow-primary/[0.06]">
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm text-muted-foreground">Completá el formulario; recibirás confirmación en pantalla al enviar.</p>
        <div className="space-y-2">
          <Label htmlFor="c-name">Nombre</Label>
          <Input id="c-name" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="c-email">Email</Label>
          <Input id="c-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="c-phone">Teléfono (opcional)</Label>
          <Input id="c-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Tipo</Label>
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
        <div className="space-y-2">
          <Label htmlFor="c-msg">Mensaje</Label>
          <Textarea id="c-msg" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} required />
        </div>
        {feedback ? <p className="text-sm text-primary">{feedback}</p> : null}
        <Button type="submit" className="w-full shadow-md shadow-primary/15" disabled={loading}>
          {loading ? "Enviando…" : "Enviar"}
        </Button>
      </form>
    </BrandPanel>
  );
}
