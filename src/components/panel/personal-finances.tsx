import { useEffect, useState, type FormEvent } from "react";
import { Plus, WalletCards } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { NumberField, TextField, FormError } from "@/components/form-fields";
import { formatMoney } from "@/lib/business";
import { readLocalSession, writeLocalSession } from "@/lib/local-session";
import { PageHeader, PanelSection, StatCard } from "./common";

type Entry = { id: string; description: string; amount: number; type: "income" | "expense" };
const KEY = "mimo3d-personal-finances-v1";
const ENABLED_KEY = "mimo3d-personal-finances-enabled-v1";

function readEntries(): Entry[] {
  return readLocalSession<Entry[]>(KEY, []);
}

export function PersonalFinancesPage() {
  const [enabled, setEnabled] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    description: "",
    amount: "",
    type: "expense" as "income" | "expense",
  });
  const [error, setError] = useState<string>();
  useEffect(() => {
    setEnabled(readLocalSession(ENABLED_KEY, false));
    setEntries(readEntries());
  }, []);
  function toggle(next: boolean) {
    setEnabled(next);
    writeLocalSession(ENABLED_KEY, next);
  }
  function save(event: FormEvent) {
    event.preventDefault();
    const amount = Number(form.amount);
    if (!form.description.trim() || !Number.isFinite(amount) || amount <= 0) {
      setError("Informe descrição e valor maior que zero.");
      return;
    }
    const next = [
      ...entries,
      { id: crypto.randomUUID(), description: form.description, amount, type: form.type },
    ];
    setEntries(next);
    writeLocalSession(KEY, next);
    setOpen(false);
    setForm({ description: "", amount: "", type: "expense" });
  }
  const income = entries
    .filter((entry) => entry.type === "income")
    .reduce((sum, entry) => sum + entry.amount, 0);
  const expense = entries
    .filter((entry) => entry.type === "expense")
    .reduce((sum, entry) => sum + entry.amount, 0);
  return (
    <>
      <PageHeader
        eyebrow="finanças pessoais"
        title="Livro-caixa separado"
        description="Desligado por padrão. Aportes e retiradas entre contas não são tratados como lucro comercial."
        action={
          <Button variant="outline" onClick={() => toggle(!enabled)}>
            {enabled ? "Desativar área" : "Ativar área"}
          </Button>
        }
      />
      {!enabled ? (
        <PanelSection title="Área pessoal desligada">
          <p className="text-sm text-muted-foreground">
            Ative somente quando quiser registrar finanças pessoais separadas do caixa da empresa.
          </p>
        </PanelSection>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Entradas pessoais"
              value={formatMoney(income)}
              icon={<WalletCards />}
            />
            <StatCard label="Saídas pessoais" value={formatMoney(expense)} icon={<WalletCards />} />
            <StatCard
              label="Saldo pessoal"
              value={formatMoney(income - expense)}
              icon={<WalletCards />}
            />
          </div>
          <div className="mt-6">
            <PanelSection
              title="Movimentos pessoais"
              action={
                <Button onClick={() => setOpen(true)}>
                  <Plus />
                  Novo movimento
                </Button>
              }
            >
              {entries.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  Nenhum movimento pessoal registrado.
                </p>
              ) : (
                <div className="divide-y">
                  {entries.map((entry) => (
                    <div key={entry.id} className="flex items-center justify-between py-3">
                      <p className="font-semibold">{entry.description}</p>
                      <p
                        className={
                          entry.type === "income" ? "font-bold text-[#3F7468]" : "font-bold"
                        }
                      >
                        {entry.type === "income" ? "+" : "−"}
                        {formatMoney(entry.amount)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </PanelSection>
          </div>
        </>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Novo movimento pessoal</DialogTitle>
          </DialogHeader>
          <form onSubmit={save} className="space-y-4">
            <TextField
              label="Descrição"
              required
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
            />
            <NumberField
              label="Valor (R$)"
              required
              value={form.amount}
              onChange={(event) => setForm({ ...form, amount: event.target.value })}
            />
            <div className="flex gap-2">
              <Button
                type="button"
                variant={form.type === "income" ? "default" : "outline"}
                onClick={() => setForm({ ...form, type: "income" })}
              >
                Entrada
              </Button>
              <Button
                type="button"
                variant={form.type === "expense" ? "default" : "outline"}
                onClick={() => setForm({ ...form, type: "expense" })}
              >
                Saída
              </Button>
            </div>
            <FormError message={error} />
            <div className="flex justify-end">
              <Button type="submit">Salvar</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
