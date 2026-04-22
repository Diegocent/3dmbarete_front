"use client";

import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { apiUrl } from "@/lib/api";
import { BrandPanel } from "@/components/brand/brand-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";

export function RegisterForm() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loyaltyCode, setLoyaltyCode] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(apiUrl("/api/register"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, loyaltyCode }),
      });
      const data = (await res.json()) as { error?: string; loyaltyActivated?: boolean };
      if (!res.ok) {
        toast({
          variant: "destructive",
          title: "No se pudo registrar",
          description: data.error ?? "Revisá los datos e intentá de nuevo.",
        });
        return;
      }

      const description = data.loyaltyActivated
        ? "Tenés acceso a clientes fieles por 90 días. Iniciá sesión con tu correo y contraseña."
        : "Iniciá sesión con tu correo y contraseña. Si más adelante tenés un código de fidelidad, activalo en Clientes fieles.";

      toast({
        variant: "success",
        title: "Cuenta creada",
        description,
      });

      setName("");
      setEmail("");
      setPassword("");
      setLoyaltyCode("");

      const callbackUrl = searchParams.get("callbackUrl");
      const next = new URLSearchParams();
      if (callbackUrl) next.set("callbackUrl", callbackUrl);
      const q = next.toString();
      navigate(q ? `/login?${q}` : "/login", { replace: true });
    } catch {
      toast({
        variant: "destructive",
        title: "Error de red",
        description: "No se pudo conectar. Intentá de nuevo.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <BrandPanel>
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Si tenés un código de cliente fiel, ingresalo para desbloquear el área exclusiva.
        </p>
        <div className="space-y-2">
          <Label htmlFor="r-name">Nombre</Label>
          <Input id="r-name" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="r-email">Email</Label>
          <Input id="r-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="r-pass">Contraseña</Label>
          <Input id="r-pass" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="r-code">Código cliente fiel (opcional)</Label>
          <Input id="r-code" value={loyaltyCode} onChange={(e) => setLoyaltyCode(e.target.value)} placeholder="Ej: MBR-A1B2C3D4" />
        </div>
        <Button type="submit" className="w-full shadow-md shadow-primary/15" disabled={loading}>
          {loading ? "Registrando…" : "Crear cuenta"}
        </Button>
      </form>
    </BrandPanel>
  );
}
