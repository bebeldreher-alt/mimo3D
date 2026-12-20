import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Plus, Target } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FormError, NumberField, TextField } from "@/components/form-fields";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { localPanelActions } from "@/lib/local-panel";
import { formatMoney } from "@/lib/business";
import { PageHeader, PanelSection, usePanelData } from "./common";

const blank = {
  id: "",
  description: "",
  targetAmount: "",
  currentAmount: "0",
  startDate: "",
  targetDate: "",
  goalType: "cash_saved",
  currency: "BRL",
  status: "draft",
  confirmed: false,
};

export function GoalsPage() {
  const data = usePanelData();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState<string>();
  const save = useMutation({
    mutationFn: localPanelActions.saveGoal,
    onSuccess: () => {
      setOpen(false);
      toast.success("Meta salva.");
    },
  });
  function submit(event: FormEvent) {
    event.preventDefault();
    const target = Number(form.targetAmount);
    if (!form.description.trim() || !form.targetDate || !Number.isFinite(target) || target <= 0) {
      setError("Informe descrição, data e valor alvo.");
      return;
    }
    save.mutate({
      data: {
        ...form,
        id: form.id || undefined,
        targetAmount: target,
        currentAmount: Number(form.currentAmount),
        confirmed: form.confirmed,
      },
    });
  }
  return (
    <>
      <PageHeader
        eyebrow="metas"
        title="Metas com tipo e moeda explícitos"
        description="A meta de 100k permanece em rascunho até confirmar se é caixa, faturamento ou lucro."
        action={
          <Button
            onClick={() => {
              setForm(blank);
              setError(undefined);
              setOpen(true);
            }}
          >
            <Plus />
            Nova meta
          </Button>
        }
      />
      <PanelSection title="Metas cadastradas">
        {data.goals.length === 0 ? (
          <div className="py-10 text-center">
            <Target className="mx-auto mb-3 size-8 text-muted-foreground" />
            <p className="font-semibold">Nenhuma meta cadastrada</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Não há valores fictícios ou moeda presumida.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {data.goals.map((goal) => (
              <article key={goal.id} className="rounded-2xl border p-4">
                <p className="font-bold">{goal.description}</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {goal.goal_type} · {goal.currency} ·{" "}
                  {goal.confirmed ? "Confirmada" : "Aguardando confirmação"}
                </p>
                <p className="mt-3 font-bold">
                  {formatMoney(goal.current_amount)} de {formatMoney(goal.target_amount)}
                </p>
              </article>
            ))}
          </div>
        )}
      </PanelSection>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nova meta</DialogTitle>
            <DialogDescription>
              Tipo e moeda são obrigatórios. Não há conversão automática.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <TextField
              label="Descrição"
              required
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
            />
            <Field label="Tipo">
              <Select
                value={form.goalType}
                onValueChange={(goalType) => setForm({ ...form, goalType })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash_saved">Dinheiro em caixa</SelectItem>
                  <SelectItem value="revenue">Faturamento</SelectItem>
                  <SelectItem value="profit">Lucro</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Moeda">
              <Select
                value={form.currency}
                onValueChange={(currency) => setForm({ ...form, currency })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BRL">BRL</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <NumberField
              label="Valor alvo"
              required
              value={form.targetAmount}
              onChange={(event) => setForm({ ...form, targetAmount: event.target.value })}
            />
            <NumberField
              label="Valor atual"
              value={form.currentAmount}
              onChange={(event) => setForm({ ...form, currentAmount: event.target.value })}
            />
            <TextField
              label="Início"
              type="date"
              value={form.startDate}
              onChange={(event) => setForm({ ...form, startDate: event.target.value })}
            />
            <TextField
              label="Data alvo"
              type="date"
              required
              value={form.targetDate}
              onChange={(event) => setForm({ ...form, targetDate: event.target.value })}
            />
            <FormError message={error} />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit">Salvar meta</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
