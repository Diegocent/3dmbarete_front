"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { changeOwnPassword } from "@/lib/auth-api";
import { toast } from "@/components/ui/use-toast";
import { useAuth } from "@/contexts/auth-context";
import { useNavigate } from "react-router-dom";

export function AdminPasswordForm() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast({ variant: "destructive", title: "Las contraseñas no coinciden" });
      return;
    }
    setLoading(true);
    const res = await changeOwnPassword({ currentPassword, newPassword, confirmPassword });
    setLoading(false);
    if (!res.ok) {
      toast({ variant: "destructive", title: "No se pudo actualizar", description: res.error });
      return;
    }
    toast({
      variant: "success",
      title: "Contraseña actualizada",
      description: "Volvé a iniciar sesión con la nueva contraseña.",
    });
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    await signOut();
    navigate("/admin/login", { replace: true });
  };

  return (
    <form onSubmit={(e) => void onSubmit(e)} className="mx-auto max-w-md space-y-4 rounded-xl border bg-card p-6 shadow-sm">
      <p className="text-sm text-muted-foreground">
        Cambiá la contraseña de tu cuenta administrador. Se guarda en la base de datos y cerramos la sesión actual.
      </p>
      <div className="grid gap-1.5">
        <Label htmlFor="admin-current-pass">Contraseña actual</Label>
        <Input
          id="admin-current-pass"
          type="password"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          required
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="admin-new-pass">Nueva contraseña</Label>
        <Input
          id="admin-new-pass"
          type="password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          required
          minLength={8}
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="admin-confirm-pass">Confirmar nueva contraseña</Label>
        <Input
          id="admin-confirm-pass"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          minLength={8}
        />
      </div>
      <Button type="submit" disabled={loading}>
        {loading ? "Guardando…" : "Guardar contraseña"}
      </Button>
    </form>
  );
}
