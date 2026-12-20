import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Settings } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { NumberField, TextField, FormError } from "@/components/form-fields";
import { localPanelActions, resetLocalPanel } from "@/lib/local-panel";
import { PageHeader, PanelSection, usePanelData } from "./common";
import { PersonalFinancesPage } from "./personal-finances";

export function SettingsPage() {
  const data = usePanelData();
  const [form, setForm] = useState({
    openingBalance: String(data.settings?.opening_balance ?? 0),
    displayName: data.profile?.display_name ?? "Isabella",
  });
  const [error, setError] = useState<string>();
  const save = useMutation({
    mutationFn: localPanelActions.saveSettings,
    onSuccess: () => toast.success("Configurações salvas."),
  });
  function submit(event: FormEvent) {
    event.preventDefault();
    const openingBalance = Number(form.openingBalance);
    if (!form.displayName.trim() || !Number.isFinite(openingBalance)) {
      setError("Informe nome e saldo inicial válido.");
      return;
    }
    save.mutate({ data: { openingBalance, displayName: form.displayName, preferences: {} } });
  }
  return (
    <>
      <PageHeader
        eyebrow="configurações"
        title="Perfil Isabella e caixa"
        description="Modo local/sessão ativo. Os dados ficam neste navegador e o Supabase continua pronto para ativação externa."
      />
      <form onSubmit={submit}>
        <PanelSection title="Dados da vendedora">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Nome exibido"
              value={form.displayName}
              onChange={(event) => setForm({ ...form, displayName: event.target.value })}
            />
            <NumberField
              label="Saldo inicial do caixa (R$)"
              value={form.openingBalance}
              onChange={(event) => setForm({ ...form, openingBalance: event.target.value })}
            />
          </div>
          <FormError message={error} />
          <Button type="submit" className="mt-5">
            Salvar configurações
          </Button>
        </PanelSection>
      </form>
      <div className="mt-6">
        <PanelSection title="Sessão local">
          <div className="flex items-center gap-3">
            <Settings className="size-5 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              A sessão local mantém o acesso imediato sem publicar ou compartilhar dados.
            </p>
          </div>
          <div className="mt-10">
            <PersonalFinancesPage />
          </div>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => {
              if (window.confirm("Reiniciar todos os dados locais?")) resetLocalPanel();
            }}
          >
            Reiniciar dados locais
          </Button>
        </PanelSection>
      </div>
    </>
  );
}
