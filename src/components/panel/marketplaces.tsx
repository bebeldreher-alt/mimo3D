import { useState, type FormEvent } from "react";
import { Music2, Plus, ShoppingBag, Store, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FormError, NumberField, TextField } from "@/components/form-fields";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  clearMarketplaceTestData,
  readMarketplaceEntries,
  saveMarketplaceEntry,
  type MarketplaceEntry,
} from "@/lib/marketplaces";
import { formatMoney, toLocalDateInput } from "@/lib/business";
import { PageHeader, PanelSection, StatCard } from "./common";

type Channel = "Mercado Livre" | "Shopee" | "TikTok Shop";
type FormState = {
  channel: Channel;
  orderDate: string;
  orderNumber: string;
  grossRevenue: string;
  feePercentage: string;
  fixedFee: string;
  shipping: string;
  productionCost: string;
  plan: "Clássico" | "Premium";
};

const blank: FormState = {
  channel: "Mercado Livre",
  orderDate: toLocalDateInput(),
  orderNumber: "",
  grossRevenue: "",
  feePercentage: "",
  fixedFee: "",
  shipping: "",
  productionCost: "",
  plan: "Clássico",
};

function fee(entry: MarketplaceEntry) {
  if (entry.fee_percentage === null) return null;
  return entry.gross_revenue * (entry.fee_percentage / 100) + (entry.fixed_fee ?? 0);
}

function net(entry: MarketplaceEntry) {
  const feeAmount = fee(entry);
  if (feeAmount === null) return null;
  return entry.gross_revenue - feeAmount - entry.shipping - entry.production_cost;
}

export function MarketplacesPage() {
  const [entries, setEntries] = useState(readMarketplaceEntries);
  const [activeChannel, setActiveChannel] = useState<Channel>("Mercado Livre");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(blank);
  const [error, setError] = useState<string>();

  function submit(event: FormEvent) {
    event.preventDefault();
    setError(undefined);
    const gross = Number(form.grossRevenue);
    const percentage = form.feePercentage ? Number(form.feePercentage) : null;
    const fixed = form.fixedFee ? Number(form.fixedFee) : null;
    const shipping = Number(form.shipping);
    const production = Number(form.productionCost);
    if (
      !form.orderNumber.trim() ||
      !Number.isFinite(gross) ||
      gross <= 0 ||
      !Number.isFinite(shipping) ||
      !Number.isFinite(production)
    ) {
      setError("Preencha número, receita, envio e custo de produção.");
      return;
    }
    const entry = saveMarketplaceEntry({
      channel: form.channel,
      order_date: form.orderDate,
      order_number: form.orderNumber,
      gross_revenue: gross,
      fee_percentage: percentage,
      fixed_fee: fixed,
      shipping,
      production_cost: production,
      plan: form.channel === "Mercado Livre" ? form.plan : null,
    });
    setEntries((current) => [entry, ...current]);
    setOpen(false);
    setForm(blank);
  }

  function remove(id: string) {
    const next = entries.filter((entry) => entry.id !== id);
    localStorage.setItem("mimo3d-marketplace-entries-v1", JSON.stringify(next));
    setEntries(next);
  }

  function addTestData() {
    const testEntries: MarketplaceEntry[] = [
      {
        id: crypto.randomUUID(),
        channel: "Mercado Livre",
        order_date: toLocalDateInput(),
        order_number: "TESTE-ML",
        gross_revenue: 100,
        fee_percentage: 10,
        fixed_fee: 0,
        shipping: 10,
        production_cost: 20,
        plan: "Clássico",
        test: true,
      },
      {
        id: crypto.randomUUID(),
        channel: "Shopee",
        order_date: toLocalDateInput(),
        order_number: "TESTE-SH",
        gross_revenue: 100,
        fee_percentage: 10,
        fixed_fee: 0,
        shipping: 10,
        production_cost: 20,
        plan: null,
        test: true,
      },
      {
        id: crypto.randomUUID(),
        channel: "TikTok Shop",
        order_date: toLocalDateInput(),
        order_number: "TESTE-TT",
        gross_revenue: 100,
        fee_percentage: 10,
        fixed_fee: 0,
        shipping: 10,
        production_cost: 20,
        plan: null,
        test: true,
      },
    ];
    const next = [...testEntries, ...entries];
    localStorage.setItem("mimo3d-marketplace-entries-v1", JSON.stringify(next));
    setEntries(next);
    toast.success("Lançamentos de teste registrados.");
  }

  const channelEntries = entries.filter((entry) => entry.channel === activeChannel);
  const gross = channelEntries.reduce((sum, entry) => sum + entry.gross_revenue, 0);
  const fees = channelEntries.reduce((sum, entry) => sum + (fee(entry) ?? 0), 0);
  const netAmount = channelEntries.reduce((sum, entry) => sum + (net(entry) ?? 0), 0);
  const unknownFees = channelEntries.filter(
    (entry) => entry.fee_percentage === null,
  ).length;

  return (
    <>
      <PageHeader
        eyebrow="marketplaces"
        title="Mercado Livre, Shopee e TikTok Shop"
        description="Três dashboards independentes. Taxas reais devem ser preenchidas; dados ausentes mostram “Taxa a confirmar”."
        action={
          <Button
            onClick={() => {
              setForm({ ...blank, channel: activeChannel });
              setOpen(true);
            }}
          >
            <Plus />
            Novo pedido
          </Button>
        }
      />
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {(
          [
            ["Mercado Livre", Store],
            ["Shopee", ShoppingBag],
            ["TikTok Shop", Music2],
          ] as const
        ).map(([channel, Icon]) => (
          <button
            key={channel}
            type="button"
            onClick={() => setActiveChannel(channel)}
            className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-colors ${
              activeChannel === channel ? "bg-card shadow-sm" : "bg-muted/40"
            }`}
          >
            <Icon className="size-5 text-primary" />
            <span className="font-bold">{channel}</span>
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Receita bruta" value={formatMoney(gross)} />
        <StatCard label="Taxas informadas" value={formatMoney(fees)} />
        <StatCard label="Resultado líquido" value={formatMoney(netAmount)} />
      </div>
      {unknownFees > 0 && (
        <p className="mt-4 rounded-2xl bg-warning p-4 text-sm text-warning-foreground">
          {unknownFees} lançamento(s) com Taxa a confirmar. O líquido não inclui a taxa
          desconhecida.
        </p>
      )}
      <div className="mt-6">
        <PanelSection
          title={`Pedidos - ${activeChannel}`}
          action={
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={addTestData}>
                Somar teste
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  clearMarketplaceTestData();
                  setEntries(readMarketplaceEntries());
                  toast.success("Dados de teste removidos.");
                }}
              >
                Limpar dados de teste
              </Button>
            </div>
          }
        >
          {channelEntries.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Nenhum pedido manual registrado.
            </p>
          ) : (
            <div className="divide-y">
              {channelEntries.map((entry) => (
                <div key={entry.id} className="grid gap-3 py-4 sm:grid-cols-[1fr_auto]">
                  <div>
                    <p className="font-bold">
                      {entry.channel} · #{entry.order_number}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Bruto {formatMoney(entry.gross_revenue)} · Taxa{" "}
                      {entry.fee_percentage === null ? "Taxa a confirmar" : formatMoney(fee(entry))}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Envio {formatMoney(entry.shipping)} · Líquido {formatMoney(net(entry))}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(entry.id)}
                    aria-label="Excluir lançamento"
                  >
                    <Trash2 />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </PanelSection>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Novo pedido de marketplace</DialogTitle>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <Field label="Canal">
              <Select
                value={form.channel}
                onValueChange={(channel: Channel) => setForm({ ...form, channel })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Mercado Livre">Mercado Livre</SelectItem>
                  <SelectItem value="Shopee">Shopee</SelectItem>
                  <SelectItem value="TikTok Shop">TikTok Shop</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            {form.channel === "Mercado Livre" && (
              <Field label="Plano Mercado Livre">
                <Select
                  value={form.plan}
                  onValueChange={(plan: "Clássico" | "Premium") => setForm({ ...form, plan })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Clássico">Clássico</SelectItem>
                    <SelectItem value="Premium">Premium</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            )}
            <TextField
              label="Número do pedido"
              required
              value={form.orderNumber}
              onChange={(event) => setForm({ ...form, orderNumber: event.target.value })}
            />
            <NumberField
              label="Receita bruta (R$)"
              required
              value={form.grossRevenue}
              onChange={(event) => setForm({ ...form, grossRevenue: event.target.value })}
            />
            <NumberField
              label="Taxa percentual (%)"
              value={form.feePercentage}
              onChange={(event) => setForm({ ...form, feePercentage: event.target.value })}
            />
            <NumberField
              label="Taxa fixa (R$)"
              value={form.fixedFee}
              onChange={(event) => setForm({ ...form, fixedFee: event.target.value })}
            />
            <NumberField
              label="Envio (R$)"
              value={form.shipping}
              onChange={(event) => setForm({ ...form, shipping: event.target.value })}
            />
            <NumberField
              label="Custos de produção (R$)"
              value={form.productionCost}
              onChange={(event) => setForm({ ...form, productionCost: event.target.value })}
            />
            <FormError message={error} />
            <Button type="submit" className="w-full">
              Salvar pedido
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
