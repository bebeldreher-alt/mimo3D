import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Banknote, Plus, TrendingDown, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Field, FormError, NumberField, TextField } from "@/components/form-fields";
import { toLocalDateInput } from "@/lib/business";
import { localPanelActions } from "@/lib/local-panel";
import { usePanelData } from "./common";

type Mode = "balance" | "income" | "expense";

const blank = {
  openingBalance: "",
  description: "",
  amount: "",
  entryDate: toLocalDateInput(),
  channel: "Loja",
  category: "Filamento",
};

export function FinancialQuickActions() {
  const data = usePanelData();
  const [mode, setMode] = useState<Mode>();
  const [form, setForm] = useState(blank);
  const [error, setError] = useState<string>();
  const saveBalance = useMutation({
    mutationFn: localPanelActions.saveSettings,
    onSuccess: () => {
      setMode(undefined);
      toast.success("Saldo inicial atualizado.");
    },
  });
  const saveEntry = useMutation({
    mutationFn: localPanelActions.saveFinancialEntry,
    onSuccess: () => {
      setMode(undefined);
      toast.success("Lançamento salvo.");
    },
  });

  function open(nextMode: Mode) {
    setForm({
      ...blank,
      openingBalance: String(data.settings?.opening_balance ?? 0),
      channel: nextMode === "income" ? "Loja" : "",
      category: nextMode === "expense" ? "Filamento" : "",
    });
    setError(undefined);
    setMode(nextMode);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setError(undefined);
    if (!mode) return;
    if (mode === "balance") {
      const openingBalance = Number(form.openingBalance);
      if (!Number.isFinite(openingBalance)) {
        setError("Informe um saldo válido.");
        return;
      }
      saveBalance.mutate({
        data: {
          openingBalance,
          displayName: data.profile?.display_name ?? "Isabella",
          preferences: data.profile?.preferences ?? {},
        },
      });
      return;
    }
    const amount = Number(form.amount);
    if (!form.description.trim() || !Number.isFinite(amount) || amount <= 0) {
      setError("Informe descrição e um valor maior que zero.");
      return;
    }
    saveEntry.mutate({
      data: {
        description: form.description,
        entryDate: form.entryDate,
        entryType: mode,
        category: mode === "income" ? "Venda" : form.category,
        amount,
        channel: mode === "income" ? form.channel : null,
        notes: null,
        recurrence: "none",
        sourceKey: null,
      },
    });
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={() => open("balance")}>
          <Banknote />
          Saldo inicial
        </Button>
        <Button variant="outline" size="sm" onClick={() => open("income")}>
          <TrendingUp />
          Nova receita
        </Button>
        <Button variant="outline" size="sm" onClick={() => open("expense")}>
          <TrendingDown />
          Nova despesa
        </Button>
      </div>
      <Dialog open={mode !== undefined} onOpenChange={(open) => !open && setMode(undefined)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {mode === "balance"
                ? "Saldo atual em caixa"
                : mode === "income"
                  ? "Nova receita"
                  : "Nova despesa"}
            </DialogTitle>
            <DialogDescription>
              O lançamento é salvo neste navegador e recalcula os indicadores na hora.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            {mode === "balance" ? (
              <NumberField
                label="Saldo inicial / atual (R$)"
                required
                value={form.openingBalance}
                onChange={(event) => setForm({ ...form, openingBalance: event.target.value })}
              />
            ) : (
              <>
                <TextField
                  label="Descrição"
                  required
                  value={form.description}
                  onChange={(event) => setForm({ ...form, description: event.target.value })}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <NumberField
                    label="Valor (R$)"
                    required
                    min="0.01"
                    value={form.amount}
                    onChange={(event) => setForm({ ...form, amount: event.target.value })}
                  />
                  <TextField
                    label="Data"
                    type="date"
                    required
                    value={form.entryDate}
                    onChange={(event) => setForm({ ...form, entryDate: event.target.value })}
                  />
                </div>
                {mode === "income" ? (
                  <Field label="Canal">
                    <Select
                      value={form.channel}
                      onValueChange={(channel) => setForm({ ...form, channel })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Loja">Loja</SelectItem>
                        <SelectItem value="Mercado Livre">Mercado Livre</SelectItem>
                        <SelectItem value="Shopee">Shopee</SelectItem>
                        <SelectItem value="TikTok Shop">TikTok Shop</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                ) : (
                  <Field label="Categoria">
                    <Select
                      value={form.category}
                      onValueChange={(category) => setForm({ ...form, category })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Filamento">Filamento</SelectItem>
                        <SelectItem value="Embalagem">Embalagem</SelectItem>
                        <SelectItem value="Ferragens">Ferragens</SelectItem>
                        <SelectItem value="Fixo">Fixo</SelectItem>
                        <SelectItem value="Outros">Outros</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              </>
            )}
            <FormError message={error} />
            <div className="flex justify-end">
              <Button type="submit" disabled={saveBalance.isPending || saveEntry.isPending}>
                <Plus />
                Salvar
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
