import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormError } from "@/components/form-fields";

export const Route = createFileRoute("/redefinir-senha")({
  head: () => ({
    meta: [
      { title: "Redefinir senha — mimo3D" },
      { name: "description", content: "Defina uma nova senha para o acesso privado ao painel." },
      { property: "og:title", content: "Redefinir senha — mimo3D" },
      {
        property: "og:description",
        content: "Defina uma nova senha para o acesso privado ao painel.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [valid, setValid] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState<string>();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const recovery = hash.get("type") === "recovery";
    setValid(recovery);
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setValid(true);
    });
    setReady(true);
    return () => subscription.unsubscribe();
  }, []);

  async function updatePassword(event: FormEvent) {
    event.preventDefault();
    setMessage(undefined);
    if (password.length < 8) {
      setMessage("Use uma senha com pelo menos 8 caracteres.");
      return;
    }
    if (password !== confirmation) {
      setMessage("As senhas não são iguais.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setMessage("Não foi possível atualizar a senha. Abra novamente o link recebido por e-mail.");
      setBusy(false);
      return;
    }
    await navigate({ to: "/painel" });
  }

  return (
    <main className="grid min-h-screen place-items-center px-5 py-10">
      <div className="w-full max-w-md rounded-3xl border bg-card p-7 soft-shadow sm:p-9">
        <Brand className="mb-8" />
        <h1 className="text-3xl font-extrabold">Redefinir senha</h1>
        {!ready ? (
          <p className="mt-4 text-muted-foreground">Verificando o link…</p>
        ) : !valid ? (
          <>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Este link é inválido ou expirou. Volte à entrada e solicite uma nova recuperação.
            </p>
            <Button asChild className="mt-6 w-full">
              <Link to="/entrar">Voltar para entrar</Link>
            </Button>
          </>
        ) : (
          <form onSubmit={updatePassword} className="mt-6 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="new-password">Nova senha</Label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Repita a nova senha</Label>
              <Input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                required
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
              />
            </div>
            <FormError message={message} />
            <Button type="submit" className="w-full" disabled={busy}>
              {busy ? "Salvando…" : "Salvar nova senha"}
            </Button>
          </form>
        )}
      </div>
    </main>
  );
}
