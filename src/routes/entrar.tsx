import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, Mail } from "lucide-react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Brand, GoogleMark } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormError } from "@/components/form-fields";

const searchSchema = z.object({ access: z.string().optional() });

export const Route = createFileRoute("/entrar")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Entrar no painel — mimo3D" },
      { name: "description", content: "Acesso privado da vendedora ao painel de gestão mimo3D." },
      { property: "og:title", content: "Entrar no painel — mimo3D" },
      {
        property: "og:description",
        content: "Acesso privado da vendedora ao painel de gestão mimo3D.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { access } = Route.useSearch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string>();
  const [success, setSuccess] = useState<string>();

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) navigate({ to: "/painel" });
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  async function passwordLogin(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage(undefined);
    setSuccess(undefined);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMessage("E-mail ou senha não conferem. Confira os dados e tente novamente.");
    else await navigate({ to: "/painel" });
    setBusy(false);
  }

  async function socialLogin(provider: "google" | "lovable") {
    setBusy(true);
    setMessage(undefined);
    if (provider === "lovable") {
      setMessage("O acesso Lovable ainda não está configurado neste ambiente.");
      setBusy(false);
      return;
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/painel` },
    });
    if (error) {
      setMessage("Não foi possível abrir o acesso. Tente novamente.");
      setBusy(false);
    }
  }

  async function forgotPassword() {
    setMessage(undefined);
    setSuccess(undefined);
    if (!email.trim()) {
      setMessage("Preencha seu e-mail para receber o link de recuperação.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/redefinir-senha`,
    });
    if (error) setMessage("Não foi possível enviar o link agora. Tente novamente.");
    else
      setSuccess("Se o e-mail estiver autorizado, você receberá um link para redefinir a senha.");
    setBusy(false);
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-secondary p-12 lg:flex lg:flex-col lg:justify-between">
        <Brand />
        <div className="max-w-xl">
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-secondary-foreground">
            seu negócio, com calma e clareza
          </p>
          <h1 className="text-balance text-5xl font-extrabold leading-[1.05]">
            Cuide dos pedidos. Guarde cada conquista.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-secondary-foreground">
            Finanças, produtos, estoque e personalizações em um espaço só seu.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-3 text-sm font-semibold text-secondary-foreground">
          <span className="rounded-2xl bg-card/60 p-4">Caixa separado do lucro</span>
          <span className="rounded-2xl bg-card/60 p-4">Prévia antes de imprimir</span>
          <span className="rounded-2xl bg-card/60 p-4">Dados protegidos</span>
        </div>
      </section>
      <section className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <Button asChild variant="ghost" className="mb-8 -ml-3">
            <Link to="/">
              <ArrowLeft /> Voltar
            </Link>
          </Button>
          <Brand className="mb-8 lg:hidden" />
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary">área privada</p>
          <h2 className="mt-2 text-3xl font-extrabold">Entrar no painel</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Acesso somente para a vendedora. Não há cadastro público.
          </p>
          {access === "denied" && (
            <div className="mt-6">
              <FormError message="Este e-mail não está autorizado a acessar o painel." />
            </div>
          )}
          <form onSubmit={passwordLogin} className="mt-8 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 size-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="min-h-11 bg-card pl-10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Senha</Label>
                <button
                  type="button"
                  onClick={forgotPassword}
                  className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
                >
                  Esqueci a senha
                </button>
              </div>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="min-h-11 bg-card"
              />
            </div>
            <FormError message={message} />
            {success && (
              <p
                role="status"
                className="rounded-2xl bg-secondary p-3 text-sm text-secondary-foreground"
              >
                {success}
              </p>
            )}
            <Button type="submit" size="lg" className="w-full" disabled={busy}>
              {busy ? "Aguarde…" : "Entrar com e-mail"}
            </Button>
          </form>
          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            ou
            <span className="h-px flex-1 bg-border" />
          </div>
          <div className="grid gap-3">
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="w-full border-[#747775] bg-white text-[#1F1F1F] hover:bg-white/90"
              onClick={() => socialLogin("google")}
              disabled={busy}
            >
              <GoogleMark />
              Entrar com Google
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="w-full bg-card"
              onClick={() => socialLogin("lovable")}
              disabled={busy}
            >
              <LovableMark className="size-[18px]" />
              Entrar com Lovable
            </Button>
          </div>
          <p className="mt-8 text-center text-xs leading-relaxed text-muted-foreground">
            O primeiro acesso precisa ser preparado para o seu e-mail. Depois, use a forma de
            entrada que preferir.
          </p>
        </div>
      </section>
    </main>
  );
}
