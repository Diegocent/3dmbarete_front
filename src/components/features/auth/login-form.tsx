"use client";

import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { sanitizeInternalCallbackUrl } from "@/lib/auth-callback-url";
import { useAuth } from "@/contexts/auth-context";
import { BrandPanel } from "@/components/brand/brand-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { signInWithPassword } = useAuth();
  const callbackUrl = sanitizeInternalCallbackUrl(searchParams.get("callbackUrl"), "/");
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
        setError(res.error);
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
    <BrandPanel>
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm text-muted-foreground">Ingresá con el email y la contraseña de tu cuenta cliente.</p>
        <div className="space-y-2">
          <Label htmlFor="l-email">Email</Label>
          <Input id="l-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="l-pass">Contraseña</Label>
          <Input
            id="l-pass"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </div>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <Button type="submit" className="w-full shadow-md shadow-primary/15" disabled={loading}>
          {loading ? "Ingresando…" : "Ingresar"}
        </Button>
        <p className="border-t border-border/80 pt-4 text-center text-sm">
          <Link to="/admin/login" className="text-muted-foreground underline-offset-4 hover:text-primary hover:underline">
            Acceso administrador
          </Link>
        </p>
      </form>
    </BrandPanel>
  );
}
