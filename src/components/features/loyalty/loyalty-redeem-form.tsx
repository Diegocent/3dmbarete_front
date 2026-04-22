"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/contexts/auth-context";
import { BrandPanel } from "@/components/brand/brand-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";
import type { SessionUser } from "@/lib/session-user";

type ApiRedeemResponse = {
  ok?: boolean;
  token?: string;
  user?: SessionUser;
  error?: string;
};

export function LoyaltyRedeemForm() {
  const { completeSession } = useAuth();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ text: string; error: boolean } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setLoading(true);
    try {
      const res = await apiFetch("/api/auth/loyalty/redeem", {
        method: "POST",
        body: JSON.stringify({ code: code.trim() }),
        auth: true,
      });
      const data = (await res.json().catch(() => ({}))) as ApiRedeemResponse;
      if (!res.ok || !data.token || !data.user) {
        setMsg({ text: data.error ?? "No se pudo activar el código", error: true });
        return;
      }
      completeSession(data.token, data.user);
      toast({
        variant: "success",
        title: "Código activado",
        description: "Tu cuenta quedó habilitada para clientes fieles.",
      });
      setMsg({
        text: "Código activado. Ya podés agregar productos de clientes fieles al carrito.",
        error: false,
      });
      setCode("");
    } catch {
      setMsg({ text: "Error de red.", error: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <BrandPanel className="border-amber-500/20 bg-amber-500/[0.04] shadow-sm">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <p className="text-sm font-medium text-foreground">Activá un código nuevo</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Si ya compraste y recibiste tu código de cliente fiel, ingresalo acá para habilitar tus beneficios.
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="loyalty-redeem-code">Código</Label>
          <Input
            id="loyalty-redeem-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Ej: MBR-A1B2C3D4"
            autoComplete="off"
            className="font-mono text-sm"
          />
        </div>
        {msg ? <p className={`text-sm ${msg.error ? "text-destructive" : "text-primary"}`}>{msg.text}</p> : null}
        <Button type="submit" className="w-full" disabled={loading || code.trim().length < 4}>
          {loading ? "Activando…" : "Activar código"}
        </Button>
      </form>
    </BrandPanel>
  );
}
