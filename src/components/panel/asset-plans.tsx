import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { PackageOpen, Pencil, Plus, Printer, Target, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AreaField, Field, FormError, NumberField, TextField } from "@/components/form-fields";
import { formatDate, formatMoney, toLocalDateInput, type AssetPlan } from "@/lib/business";
import { localPanelActions } from "@/lib/local-panel";
import { PanelSection, usePanelData } from "./common";

const blankPlan = {
  id: "",
  name: "",
  kind: "asset" as AssetPlan["kind"],
  totalAmount: "",
};

const blankPayment = {
  paymentDate: toLocalDateInput(),
  amount: "",
  note: "",
};

const kindLabels: Record<AssetPlan["kind"], string> = {
  printer: "Impressora 3D",
  asset: "Bem",
  goal: "Meta",
};

export function PrinterPlanCard() {
  const data = usePanelData();
  const plan = data.assetPlans?.find((item) => item.kind === "printer");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    totalAmount: "",
    installmentCount: "",
    installmentAmount: "",
    paidInstallments: "",
  });
  const [error, setError] = useState<string>();
  const savePlan = useMutation({
    mutationFn: localPanelActions.saveAssetPlan,
    onSuccess: () => {
      setOpen(false);
      toast.success("Plano da impressora atualizado.");
    },
  });
  const addPayment = useMutation({
    mutationFn: localPanelActions.addAssetPayment,
    onSuccess: () => toast.success("Parcela registrada."),
  });

  const paidByPayments = plan?.payments.reduce((sum, payment) => sum + payment.amount, 0) ?? 0;
  const paidInstallments = plan?.paid_installments ?? plan?.payments.length ?? 0;
  const installmentAmount =
    plan?.installment_amount ??
    (plan && plan.installment_count ? plan.total_amount / plan.installment_count : 0);
  const paidAmount = Math.max(paidByPayments, paidInstallments * installmentAmount);
  const remaining = Math.max(0, (plan?.total_amount ?? 0) - paidAmount);
  const progress =
    plan && plan.total_amount > 0
      ? Math.min(100, Math.max(0, (paidAmount / plan.total_amount) * 100))
      : 0;

  function edit() {
    setForm({
      totalAmount: String(plan?.total_amount ?? ""),
      installmentCount: String(plan?.installment_count ?? ""),
      installmentAmount: String(plan?.installment_amount ?? ""),
      paidInstallments: String(plan?.paid_installments ?? plan?.payments.length ?? 0),
    });
    setError(undefined);
    setOpen(true);
  }

  function updateInstallment(total: string, count: string) {
    const totalValue = Number(total);
    const countValue = Number(count);
    setForm({
      ...form,
      totalAmount: total,
      installmentCount: count,
      installmentAmount:
        totalValue > 0 && countValue > 0
          ? (totalValue / countValue).toFixed(2)
          : form.installmentAmount,
    });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const totalAmount = Number(form.totalAmount);
    const installmentCount = Number(form.installmentCount);
    const installmentAmountValue = Number(form.installmentAmount);
    const paidInstallmentsValue = Number(form.paidInstallments);
    if (
      !Number.isFinite(totalAmount) ||
      totalAmount <= 0 ||
      !Number.isFinite(installmentCount) ||
      installmentCount <= 0 ||
      !Number.isFinite(installmentAmountValue) ||
      installmentAmountValue <= 0 ||
      !Number.isFinite(paidInstallmentsValue) ||
      paidInstallmentsValue < 0
    ) {
      setError("Informe total, parcelas, valor por parcela e parcelas pagas.");
      return;
    }
    savePlan.mutate({
      data: {
        id: plan?.id,
        name: "Impressora 3D",
        kind: "printer",
        totalAmount,
        installmentCount,
        installmentAmount: installmentAmountValue,
        paidInstallments: paidInstallmentsValue,
      },
    });
  }

  function registerInstallment() {
    if (!plan || installmentAmount <= 0) {
      setOpen(true);
      return;
    }
    addPayment.mutate({
      data: {
        planId: plan.id,
        paymentDate: toLocalDateInput(),
        amount: installmentAmount,
        note: `Parcela ${paidInstallments + 1}`,
      },
    });
  }

  return (
    <>
      <article className="rounded-2xl border bg-muted/40 p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Impressora 3D
            </p>
            <p className="mt-2 text-2xl font-extrabold">{formatMoney(paidAmount)}</p>
            <p className="text-sm text-muted-foreground">
              {plan?.total_amount
                ? `de ${formatMoney(plan.total_amount)} · ${paidInstallments} parcela(s) paga(s)`
                : "Configure o total e as parcelas"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={edit}>
              <Pencil />
              Configurar
            </Button>
            <Button
              size="sm"
              onClick={registerInstallment}
              disabled={!plan || installmentAmount <= 0}
            >
              <Plus />+ Registrar parcela paga
            </Button>
          </div>
        </div>
        <Progress value={progress} className="mt-5 h-3" />
        <div className="mt-2 flex justify-between text-xs text-muted-foreground">
          <span>{progress.toFixed(1)}% pago</span>
          <span>Saldo restante: {formatMoney(remaining)}</span>
        </div>
      </article>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Configurar impressora 3D</DialogTitle>
            <DialogDescription>
              Informe o valor real, o parcelamento e quantas parcelas já foram pagas.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <NumberField
              label="Valor total (R$)"
              required
              min="0.01"
              value={form.totalAmount}
              onChange={(event) => updateInstallment(event.target.value, form.installmentCount)}
            />
            <NumberField
              label="Número total de parcelas"
              required
              min="1"
              value={form.installmentCount}
              onChange={(event) => updateInstallment(form.totalAmount, event.target.value)}
            />
            <NumberField
              label="Valor de cada parcela (R$)"
              required
              min="0.01"
              value={form.installmentAmount}
              onChange={(event) => setForm({ ...form, installmentAmount: event.target.value })}
            />
            <NumberField
              label="Parcelas já pagas"
              required
              min="0"
              value={form.paidInstallments}
              onChange={(event) => setForm({ ...form, paidInstallments: event.target.value })}
            />
            <FormError message={error} />
            <div className="flex justify-end">
              <Button type="submit" disabled={savePlan.isPending}>
                Salvar plano
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function AssetPlansSection() {
  const data = usePanelData();
  const plans = (data.assetPlans ?? []).filter((plan) => plan.kind !== "printer");
  const [planOpen, setPlanOpen] = useState(false);
  const [planForm, setPlanForm] = useState(blankPlan);
  const [planError, setPlanError] = useState<string>();
  const [paymentPlanId, setPaymentPlanId] = useState<string>();
  const [paymentForm, setPaymentForm] = useState(blankPayment);
  const [paymentError, setPaymentError] = useState<string>();

  const savePlan = useMutation({
    mutationFn: localPanelActions.saveAssetPlan,
    onSuccess: () => {
      setPlanOpen(false);
      toast.success("Bem ou meta salvo.");
    },
    onError: () => setPlanError("Não foi possível salvar. Confira os campos."),
  });
  const removePlan = useMutation({
    mutationFn: localPanelActions.deleteAssetPlan,
    onSuccess: () => toast.success("Bem ou meta excluído."),
    onError: () => toast.error("Não foi possível excluir."),
  });
  const addPayment = useMutation({
    mutationFn: localPanelActions.addAssetPayment,
    onSuccess: () => {
      setPaymentPlanId(undefined);
      toast.success("Pagamento registrado.");
    },
    onError: () => setPaymentError("Não foi possível registrar o pagamento."),
  });
  const removePayment = useMutation({
    mutationFn: localPanelActions.deleteAssetPayment,
    onSuccess: () => toast.success("Pagamento excluído."),
    onError: () => toast.error("Não foi possível excluir o pagamento."),
  });

  function editPlan(plan: AssetPlan) {
    setPlanForm({
      id: plan.id,
      name: plan.name,
      kind: plan.kind,
      totalAmount: String(plan.total_amount),
    });
    setPlanError(undefined);
    setPlanOpen(true);
  }

  function submitPlan(event: FormEvent) {
    event.preventDefault();
    const total = Number(planForm.totalAmount);
    if (!planForm.name.trim() || !Number.isFinite(total) || total < 0) {
      setPlanError("Informe nome e um valor total igual ou maior que zero.");
      return;
    }
    savePlan.mutate({
      data: {
        ...(planForm.id ? { id: planForm.id } : {}),
        name: planForm.name,
        kind: planForm.kind,
        totalAmount: total,
      },
    });
  }

  function submitPayment(event: FormEvent) {
    event.preventDefault();
    const amount = Number(paymentForm.amount);
    if (!paymentPlanId || !Number.isFinite(amount) || amount <= 0) {
      setPaymentError("Informe um valor maior que zero.");
      return;
    }
    addPayment.mutate({
      data: {
        planId: paymentPlanId,
        paymentDate: paymentForm.paymentDate,
        amount,
        note: paymentForm.note,
      },
    });
  }

  return (
    <>
      <PanelSection
        title="Compra / Parcelamento de bens e metas"
        description="Registre o valor total informado por você e os pagamentos reais. Nenhum valor é presumido."
        action={
          <Button
            onClick={() => {
              setPlanForm(blankPlan);
              setPlanError(undefined);
              setPlanOpen(true);
            }}
          >
            <Plus />
            Novo bem/meta
          </Button>
        }
      >
        <div className="mb-6">
          <PrinterPlanCard />
        </div>
        {plans.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Nenhum bem ou meta cadastrado.
          </p>
        ) : (
          <div className="space-y-5">
            {plans.map((plan) => {
              const paid = plan.payments.reduce((sum, payment) => sum + payment.amount, 0);
              const remaining = Math.max(0, plan.total_amount - paid);
              const progress =
                plan.total_amount > 0
                  ? Math.min(100, Math.max(0, (paid / plan.total_amount) * 100))
                  : 0;
              const Icon =
                plan.kind === "printer" ? Printer : plan.kind === "goal" ? Target : PackageOpen;
              return (
                <article key={plan.id} className="rounded-2xl border p-4 sm:p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted">
                        <Icon className="size-5" />
                      </span>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                          {kindLabels[plan.kind]}
                        </p>
                        <h3 className="mt-1 text-lg font-extrabold">{plan.name}</h3>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => editPlan(plan)}
                        aria-label={`Editar ${plan.name}`}
                      >
                        <Pencil />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          if (
                            window.confirm(
                              `Excluir “${plan.name}” e todos os pagamentos? Esta ação não pode ser desfeita.`,
                            )
                          )
                            removePlan.mutate({ data: { id: plan.id } });
                        }}
                        aria-label={`Excluir ${plan.name}`}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-5 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-xl bg-muted p-3">
                      <p className="text-xs text-muted-foreground">Valor total</p>
                      <p className="mt-1 font-bold">
                        {plan.total_amount > 0 ? formatMoney(plan.total_amount) : "A informar"}
                      </p>
                    </div>
                    <div className="rounded-xl bg-muted p-3">
                      <p className="text-xs text-muted-foreground">Pago até agora</p>
                      <p className="mt-1 font-bold">{formatMoney(paid)}</p>
                    </div>
                    <div className="rounded-xl bg-muted p-3">
                      <p className="text-xs text-muted-foreground">Saldo restante</p>
                      <p className="mt-1 font-bold">
                        {plan.total_amount > 0 ? formatMoney(remaining) : "A informar"}
                      </p>
                    </div>
                  </div>
                  <div className="mt-5">
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span className="font-semibold">Progresso pago</span>
                      <span className="text-muted-foreground">
                        {plan.total_amount > 0 ? `${progress.toFixed(1)}%` : "Aguardando total"}
                      </span>
                    </div>
                    <Progress value={progress} className="h-3" />
                  </div>
                  <div className="mt-5 flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold">Pagamentos registrados</p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setPaymentPlanId(plan.id);
                        setPaymentForm(blankPayment);
                        setPaymentError(undefined);
                      }}
                    >
                      <Plus />
                      Registrar pagamento
                    </Button>
                  </div>
                  {plan.payments.length === 0 ? (
                    <p className="mt-3 rounded-xl bg-muted/60 p-4 text-sm text-muted-foreground">
                      Nenhum pagamento registrado.
                    </p>
                  ) : (
                    <div className="mt-3 overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Data</TableHead>
                            <TableHead>Observação</TableHead>
                            <TableHead className="text-right">Valor</TableHead>
                            <TableHead className="w-[70px]" />
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {plan.payments.map((payment) => (
                            <TableRow key={payment.id}>
                              <TableCell>{formatDate(payment.payment_date)}</TableCell>
                              <TableCell>{payment.note || "Sem observação"}</TableCell>
                              <TableCell className="text-right font-bold">
                                {formatMoney(payment.amount)}
                              </TableCell>
                              <TableCell>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    if (
                                      window.confirm(
                                        `Excluir o pagamento de ${formatMoney(payment.amount)}?`,
                                      )
                                    )
                                      removePayment.mutate({
                                        data: { planId: plan.id, paymentId: payment.id },
                                      });
                                  }}
                                  aria-label={`Excluir pagamento de ${formatMoney(payment.amount)}`}
                                >
                                  <Trash2 />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </PanelSection>

      <Dialog open={planOpen} onOpenChange={setPlanOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{planForm.id ? "Editar bem ou meta" : "Novo bem ou meta"}</DialogTitle>
            <DialogDescription>
              Informe somente dados reais. O progresso é calculado pelos pagamentos registrados.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitPlan} className="space-y-4">
            <TextField
              label="Nome"
              required
              value={planForm.name}
              onChange={(event) => setPlanForm({ ...planForm, name: event.target.value })}
            />
            <Field label="Tipo">
              <Select
                value={planForm.kind}
                onValueChange={(kind: AssetPlan["kind"]) => setPlanForm({ ...planForm, kind })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="printer">Impressora 3D</SelectItem>
                  <SelectItem value="asset">Outro bem</SelectItem>
                  <SelectItem value="goal">Meta</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <NumberField
              label="Valor total (R$)"
              required
              min="0"
              value={planForm.totalAmount}
              onChange={(event) => setPlanForm({ ...planForm, totalAmount: event.target.value })}
            />
            <FormError message={planError} />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setPlanOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={savePlan.isPending}>
                Salvar
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={paymentPlanId !== undefined}
        onOpenChange={(open) => !open && setPaymentPlanId(undefined)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Registrar pagamento</DialogTitle>
            <DialogDescription>
              O valor será somado ao pago até agora e reduzirá o saldo restante.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitPayment} className="space-y-4">
            <TextField
              label="Data"
              type="date"
              required
              value={paymentForm.paymentDate}
              onChange={(event) =>
                setPaymentForm({ ...paymentForm, paymentDate: event.target.value })
              }
            />
            <NumberField
              label="Valor pago (R$)"
              required
              min="0.01"
              value={paymentForm.amount}
              onChange={(event) => setPaymentForm({ ...paymentForm, amount: event.target.value })}
            />
            <AreaField
              label="Observação (opcional)"
              value={paymentForm.note}
              onChange={(event) => setPaymentForm({ ...paymentForm, note: event.target.value })}
            />
            <FormError message={paymentError} />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setPaymentPlanId(undefined)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={addPayment.isPending}>
                Registrar
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
