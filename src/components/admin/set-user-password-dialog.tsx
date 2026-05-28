"use client";

import { useState } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adminSetUserPassword } from "@/lib/admin-api";
import { toast } from "@/components/ui/use-toast";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  email: string;
};

export function SetUserPasswordDialog({ open, onOpenChange, userId, email }: Props) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const reset = () => {
    setNewPassword("");
    setConfirmPassword("");
  };

  const onSave = async () => {
    if (newPassword.length < 8) {
      toast({ variant: "destructive", title: "Mínimo 8 caracteres" });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({ variant: "destructive", title: "La confirmación no coincide" });
      return;
    }
    setLoading(true);
    const res = await adminSetUserPassword(userId, newPassword);
    setLoading(false);
    if (!res.ok) {
      toast({ variant: "destructive", title: "No se pudo guardar", description: res.error });
      return;
    }
    toast({
      variant: "success",
      title: "Contraseña actualizada",
      description: `Se guardó una nueva contraseña para ${email}.`,
    });
    reset();
    onOpenChange(false);
  };

  return (
    <AlertDialog
      open={open}
      onOpenChange={(o) => {
        if (!o) reset();
        onOpenChange(o);
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Nueva contraseña</AlertDialogTitle>
          <AlertDialogDescription>
            Asigná una contraseña nueva para <strong>{email}</strong>. El usuario deberá usarla en el próximo inicio de
            sesión.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="grid gap-3 py-2">
          <div className="grid gap-1.5">
            <Label htmlFor="set-user-pass">Contraseña nueva</Label>
            <Input
              id="set-user-pass"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={8}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="set-user-pass-confirm">Confirmar</Label>
            <Input
              id="set-user-pass-confirm"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={8}
            />
          </div>
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancelar</AlertDialogCancel>
          <Button type="button" disabled={loading} onClick={() => void onSave()}>
            {loading ? "Guardando…" : "Guardar"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
