"use client";

import { useEffect, useState, useTransition } from "react";
import { useSearchParams } from "react-router-dom";
import { LoginForm } from "@/components/features/auth/login-form";
import { RegisterForm } from "@/components/features/auth/register-form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TopBusyBar } from "@/components/ui/top-busy-bar";

type TabValue = "login" | "registro";

export function AccesoTabs() {
  const [searchParams] = useSearchParams();
  const param = searchParams.get("tab");
  const fromUrl: TabValue = param === "registro" ? "registro" : "login";
  const [tab, setTab] = useState<TabValue>(fromUrl);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setTab(fromUrl);
  }, [fromUrl]);

  return (
    <>
      <TopBusyBar show={isPending} />
      <Tabs
        value={tab}
        onValueChange={(v) => startTransition(() => setTab(v as TabValue))}
        className="w-full"
      >
      <TabsList className="grid h-auto w-full grid-cols-2 gap-1 p-1">
        <TabsTrigger
          value="login"
          className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm"
        >
          Iniciar sesión
        </TabsTrigger>
        <TabsTrigger
          value="registro"
          className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm"
        >
          Registrarme
        </TabsTrigger>
      </TabsList>
      <TabsContent value="login" className="mt-6">
        <LoginForm />
      </TabsContent>
      <TabsContent value="registro" className="mt-6">
        <RegisterForm />
      </TabsContent>
    </Tabs>
    </>
  );
}
