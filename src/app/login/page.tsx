"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { AlterLogo } from "@/components/shared/alter-logo";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useI18n } from "@/i18n/context";
import { API_HOSTS, resolveApiBase } from "@/lib/api-hosts";

const API_HOST_STORAGE_KEY = "engineering_portal_api";

type LoginForm = {
  email: string;
  password: string;
};

export default function LoginPage() {
  const router = useRouter();
  const { t } = useI18n();
  const loginSchema = useMemo(
    () =>
      z.object({
        email: z.string().email(t("login", "invalidEmail")),
        password: z.string().min(1, t("login", "passwordRequired")),
      }),
    [t]
  );
  const [loading, setLoading] = useState(false);
  const [serviceOpen, setServiceOpen] = useState(false);
  const [apiHost, setApiHost] = useState(resolveApiBase());

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(API_HOST_STORAGE_KEY);
      if (saved) setApiHost(resolveApiBase(saved));
    } catch {
      /* ignore storage errors */
    }
  }, []);

  const onApiHostChange = (value: string) => {
    const next = resolveApiBase(value);
    setApiHost(next);
    try {
      window.localStorage.setItem(API_HOST_STORAGE_KEY, next);
    } catch {
      /* ignore storage errors */
    }
  };

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    try {
      try {
        window.localStorage.setItem(API_HOST_STORAGE_KEY, apiHost);
      } catch {
        /* ignore storage errors */
      }

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, apiHost }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || t("login", "failed"));

      toast.success(t("login", "submit"));
      router.push(result.onboarded ? "/dashboard" : "/onboarding");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("login", "genericError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-gradient-to-br from-muted/40 via-background to-primary/5 p-4">
      <div className="absolute right-4 top-4 z-10">
        <LanguageSwitcher />
      </div>
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <AlterLogo width={180} height={50} className="mb-6" />
          <h1 className="mb-2 text-4xl font-bold text-primary">{t("login", "title")}</h1>
          <p className="text-muted-foreground">{t("login", "subtitle")}</p>
        </div>
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>{t("login", "cardTitle")}</CardTitle>
            <CardDescription>
              {t("login", "cardSubtitle")} {t("login", "demoHint")} demo@ornek.com / demo2026
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">{t("login", "email")}</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="demo@ornek.com"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="text-xs text-destructive">{errors.email.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">{t("login", "password")}</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="********"
                  {...register("password")}
                />
                {errors.password && (
                  <p className="text-xs text-destructive">{errors.password.message}</p>
                )}
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? t("common", "loading") : t("login", "submit")}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                {t("login", "forgotPassword")}
              </p>
              <button
                type="button"
                className="mx-auto block text-xs text-muted-foreground underline-offset-2 hover:underline"
                onClick={() => setServiceOpen(true)}
              >
                {t("login", "service")}
              </button>
            </form>
            <Dialog open={serviceOpen} onOpenChange={setServiceOpen}>
              <DialogContent className="max-w-sm">
                <DialogHeader>
                  <DialogTitle>{t("login", "service")}</DialogTitle>
                  <DialogDescription>{t("login", "serviceHint")}</DialogDescription>
                </DialogHeader>
                <div className="grid gap-2">
                  {API_HOSTS.map((host) => (
                    <Button
                      key={host.url}
                      type="button"
                      variant={apiHost === host.url ? "default" : "outline"}
                      onClick={() => {
                        onApiHostChange(host.url);
                        setServiceOpen(false);
                      }}
                    >
                      {host.host}
                    </Button>
                  ))}
                </div>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
