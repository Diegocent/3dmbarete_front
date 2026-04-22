"use client";

import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { BrandPanel } from "@/components/brand/brand-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { sanitizeInternalCallbackUrl } from "@/lib/auth-callback-url";
import { useAuth } from "@/contexts/auth-context";

export function AdminLoginForm() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { signInWithPassword, signOut } = useAuth();
  const callbackUrl = sanitizeInternalCallbackUrl(searchParams.get("callbackUrl"), "/admin");
  const accessError = searchParams.get("error");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await signInWithPassword(email, password);
      if (!res.ok) {
        setError("Credenciales incorrectas.");
        return;
      }
      if (res.user.role !== "ADMIN") {
        await signOut();
        setError("Esta cuenta no es administrador.");
        return;
      }
      navigate(callbackUrl, { replace: true });
    } catch {
      setError("Error de red.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <BrandPanel className="border-border/90 shadow-lg shadow-primary/[0.06]">
      <form onSubmit={submit} className="space-y-4">
        {accessError === "no_admin" ? (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-100">
            Tu sesión actual es de cliente (no administrador). Ingresá con la cuenta admin o cerrá sesión en la tienda y volvé a intentar.
          </p>
        ) : null}
        <div className="space-y-2">
          <Label htmlFor="a-email">Email</Label>
          <Input
            id="a-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="a-pass">Contraseña</Label>
          <Input
            id="a-pass"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </div>
        {error ? <p className="text-sm font-medium text-destructive">{error}</p> : null}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Ingresando…" : "Entrar al panel"}
        </Button>
      </form>
    </BrandPanel>
  );
}
