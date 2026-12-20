import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { ClipboardList, Eye, FileCheck2, Plus, Send } from "lucide-react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { AreaField, Field, FormError, NumberField, TextField } from "@/components/form-fields";
import { localPanelActions } from "@/lib/local-panel";
import { formatDate, formatMoney, orderStatusLabels, toLocalDateInput } from "@/lib/business";
import { PageHeader, PanelSection, usePanelData, usePanelRefresh } from "./common";

const proofLabels: Record<string, string> = {
  pending: "Arte pendente",
  sent: "Prévia enviada",
  approved: "Arte aprovada",
  revision: "Revisão solicitada",
};
const blank = {
  orderNumber: "",
  orderDate: toLocalDateInput(),
  channel: "manual",
  clientId: "",
  productId: "",
  itemName: "",
  quantity: "1",
  unitPrice: "",
  totalAmount: "",
  status: "awaiting_proof",
  marketplaceFeePercentage: "",
  marketplaceFeeAmount: "",
  firstName: "",
  proofStatus: "pending",
  freeRevisionUsed: false,
  photoConsent: false,
  photoRetentionUntil: "",
  notes: "",
};

export function OrdersPage({ tab, onTab }: { tab: string; onTab: (tab: string) => void }) {
  const data = usePanelData();
  const refresh = usePanelRefresh();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState<string>();
  const [photoUrl, setPhotoUrl] = useState<string>();
  const save = useMutation({
    mutationFn: localPanelActions.saveOrder,
    onSuccess: async () => {
      setOpen(false);
      await refresh();
      toast.success("Pedido registrado com etapa de aprovação.");
    },
    onError: () => setError("Não foi possível registrar. Os dados continuam no formulário."),
  });
  const updateRequest = useMutation({
    mutationFn: localPanelActions.updateRequestStatus,
    onSuccess: refresh,
  });
  const updateOrder = useMutation({
    mutationFn: localPanelActions.updateOrderStatus,
    onSuccess: refresh,
  });
  const photo = useMutation({
    mutationFn: async (_variables: { data: { id: string } }) => ({ url: "" }),
    onSuccess: () => toast.info("Nenhuma foto privada foi enviada neste modo local."),
    onError: () => toast.error("Não foi possível abrir a foto."),
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    setError(undefined);
    if (!form.orderNumber || !form.itemName || !form.channel) {
      setError("Preencha número, canal e item do pedido.");
      return;
    }
    save.mutate({
      data: {
        orderNumber: form.orderNumber,
        orderDate: form.orderDate,
        channel: form.channel,
        clientId: form.clientId || null,
        productId: form.productId || null,
        itemName: form.itemName,
        quantity: Number(form.quantity),
        unitPrice: form.unitPrice ? Number(form.unitPrice) : null,
        totalAmount: form.totalAmount ? Number(form.totalAmount) : null,
        status: form.status as typeof form.status,
        marketplaceFeePercentage: form.marketplaceFeePercentage
          ? Number(form.marketplaceFeePercentage)
          : null,
        marketplaceFeeAmount: form.marketplaceFeeAmount ? Number(form.marketplaceFeeAmount) : null,
        firstName: form.firstName,
        proofStatus: form.proofStatus as typeof form.proofStatus,
        freeRevisionUsed: form.freeRevisionUsed,
        photoConsent: form.photoConsent,
        photoRetentionUntil: form.photoRetentionUntil || null,
        notes: form.notes || null,
      },
    });
  }

  return (
    <>
      <PageHeader
        eyebrow="pedidos e personalização"
        title="Da arte à impressão"
        description="Registre pedidos manuais e acompanhe a prova antes de produzir. Nenhuma impressão começa sem aprovação."
        action={
          <Button
            onClick={() => {
              setForm(blank);
              setError(undefined);
              setOpen(true);
            }}
          >
            <Plus />
            <span className="hidden sm:inline">Novo pedido</span>
          </Button>
        }
      />
      <div className="mb-6 flex gap-2 rounded-2xl bg-muted p-1.5">
        <button
          onClick={() => onTab("orders")}
          className={`min-h-10 flex-1 rounded-xl px-4 text-sm font-bold ${tab === "orders" ? "bg-card shadow-sm" : "text-muted-foreground"}`}
        >
          Pedidos ({data.orders.length})
        </button>
        <button
          onClick={() => onTab("requests")}
          className={`min-h-10 flex-1 rounded-xl px-4 text-sm font-bold ${tab === "requests" ? "bg-card shadow-sm" : "text-muted-foreground"}`}
        >
          Solicitações do site ({data.requests.length})
        </button>
      </div>
      {tab === "orders" ? (
        <PanelSection
          title="Fila de produção"
          description="Atualize produção e prova separadamente para não perder o controle."
        >
          {data.orders.length === 0 ? (
            <div className="py-10 text-center">
              <ClipboardList className="mx-auto mb-3 size-8 text-muted-foreground" />
              <p className="font-semibold">Nenhum pedido manual ainda</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Registre pedidos recebidos por qualquer canal.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {data.orders.map((order) => {
                const client = data.clients.find((item) => item.id === order.client_id);
                const items = data.orderItems.filter((item) => item.order_id === order.id);
                return (
                  <article key={order.id} className="rounded-2xl border bg-background p-4">
                    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px_220px] lg:items-center">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold">#{order.order_number}</h3>
                          <span className="rounded-full bg-muted px-2 py-1 text-xs font-semibold">
                            {order.channel}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {client?.name ?? "Cliente não vinculado"} · {formatDate(order.order_date)}
                        </p>
                        <p className="mt-2 text-sm">
                          {items.map((item) => `${item.quantity}× ${item.item_name}`).join(", ") ||
                            "Sem itens"}
                        </p>
                        <p className="mt-1 text-sm font-semibold">
                          {formatMoney(order.total_amount)}
                        </p>
                      </div>
                      <Field label="Produção">
                        <Select
                          value={order.status}
                          onValueChange={(value) =>
                            updateOrder.mutate({
                              data: {
                                id: order.id,
                                status: value as typeof order.status,
                                proofStatus: order.proof_status,
                              },
                            })
                          }
                        >
                          <SelectTrigger className="bg-card">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(orderStatusLabels).map(([key, label]) => (
                              <SelectItem key={key} value={key}>
                                {label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </Field>
                      <Field label="Prova / arte">
                        <Select
                          value={order.proof_status}
                          onValueChange={(value) =>
                            updateOrder.mutate({
                              data: { id: order.id, status: order.status, proofStatus: value },
                            })
                          }
                        >
                          <SelectTrigger className="bg-card">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(proofLabels).map(([key, label]) => (
                              <SelectItem key={key} value={key}>
                                {label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </Field>
                    </div>
                    {order.proof_status !== "approved" &&
                      ["approved", "printing"].includes(order.status) && (
                        <p className="mt-3 rounded-xl bg-warning p-3 text-xs text-warning-foreground">
                          Atenção: a arte ainda não consta como aprovada.
                        </p>
                      )}
                  </article>
                );
              })}
            </div>
          )}
        </PanelSection>
      ) : (
        <PanelSection
          title="Solicitações recebidas"
          description="Os dados chegam do formulário público e ficam visíveis somente aqui."
        >
          {data.requests.length === 0 ? (
            <div className="py-10 text-center">
              <Send className="mx-auto mb-3 size-8 text-muted-foreground" />
              <p className="font-semibold">Nenhuma solicitação pelo site</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Quando alguém enviar o formulário, ela aparecerá aqui.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {data.requests.map((request) => (
                <article key={request.id} className="rounded-2xl border bg-background p-4">
                  <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto]">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold">{request.customer_name}</h3>
                        <span className="rounded-full bg-secondary px-2 py-1 text-xs font-bold text-secondary-foreground">
                          {request.collection}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {formatDate(request.created_at)} · {request.contact}
                      </p>
                      <p className="mt-3 font-semibold">{request.product_name}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Nome: {request.first_name} · Nível: {request.personalization_level}{" "}
                        {request.color_choice ? `· Cor: ${request.color_choice}` : ""}
                      </p>
                      {request.notes && <p className="mt-2 text-sm">{request.notes}</p>}
                      {request.photo_path && (
                        <div className="mt-3">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setPhotoUrl(undefined);
                              photo.mutate({ data: { id: request.id } });
                            }}
                          >
                            <Eye />
                            Ver foto enviada
                          </Button>
                        </div>
                      )}
                    </div>
                    <Field label="Situação">
                      <Select
                        value={request.status}
                        onValueChange={(value) =>
                          updateRequest.mutate({
                            data: {
                              id: request.id,
                              status: value as "new" | "in_review" | "converted" | "archived",
                            },
                          })
                        }
                      >
                        <SelectTrigger className="w-[170px] bg-card">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="new">Nova</SelectItem>
                          <SelectItem value="in_review">Em análise</SelectItem>
                          <SelectItem value="converted">Virou pedido</SelectItem>
                          <SelectItem value="archived">Arquivada</SelectItem>
                        </SelectContent>
                      </Select>
                    </Field>
                  </div>
                </article>
              ))}
            </div>
          )}
        </PanelSection>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[94vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Registrar pedido manual</DialogTitle>
            <DialogDescription>
              Relacione um cliente e um produto já cadastrado, se desejar.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Número do pedido"
              required
              value={form.orderNumber}
              onChange={(e) => setForm({ ...form, orderNumber: e.target.value })}
            />
            <TextField
              label="Data"
              type="date"
              required
              value={form.orderDate}
              onChange={(e) => setForm({ ...form, orderDate: e.target.value })}
            />
            <TextField
              label="Canal"
              required
              value={form.channel}
              onChange={(e) => setForm({ ...form, channel: e.target.value })}
            />
            <Field label="Cliente">
              <Select
                value={form.clientId}
                onValueChange={(value) => setForm({ ...form, clientId: value })}
              >
                <SelectTrigger className="min-h-11">
                  <SelectValue placeholder="Selecione, se houver" />
                </SelectTrigger>
                <SelectContent>
                  {data.clients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Produto ou kit cadastrado">
              <Select
                value={form.productId}
                onValueChange={(value) => {
                  const product = data.products.find((item) => item.id === value);
                  setForm({ ...form, productId: value, itemName: product?.name ?? form.itemName });
                }}
              >
                <SelectTrigger className="min-h-11">
                  <SelectValue placeholder="Opcional" />
                </SelectTrigger>
                <SelectContent>
                  {data.products.map((product) => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <TextField
              label="Item do pedido"
              required
              value={form.itemName}
              onChange={(e) => setForm({ ...form, itemName: e.target.value })}
            />
            <NumberField
              label="Quantidade"
              required
              min="1"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            />
            <NumberField
              label="Preço unitário (R$)"
              value={form.unitPrice}
              onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
            />
            <NumberField
              label="Total do pedido (R$)"
              value={form.totalAmount}
              onChange={(e) => setForm({ ...form, totalAmount: e.target.value })}
            />
            <NumberField
              label="Taxa do canal (%)"
              hint="Deixe vazio se não souber; nenhuma taxa é presumida."
              value={form.marketplaceFeePercentage}
              onChange={(e) => setForm({ ...form, marketplaceFeePercentage: e.target.value })}
            />
            <NumberField
              label="Taxa em valor (R$)"
              value={form.marketplaceFeeAmount}
              onChange={(e) => setForm({ ...form, marketplaceFeeAmount: e.target.value })}
            />
            <TextField
              label="Primeiro nome para personalizar"
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
            />
            <Field label="Status da produção">
              <Select
                value={form.status}
                onValueChange={(value) => setForm({ ...form, status: value })}
              >
                <SelectTrigger className="min-h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(orderStatusLabels).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Status da arte">
              <Select
                value={form.proofStatus}
                onValueChange={(value) => setForm({ ...form, proofStatus: value })}
              >
                <SelectTrigger className="min-h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(proofLabels).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <TextField
              label="Excluir fotos e nomes até"
              type="date"
              value={form.photoRetentionUntil}
              onChange={(e) => setForm({ ...form, photoRetentionUntil: e.target.value })}
            />
            <div className="flex items-center gap-2">
              <Checkbox
                id="revision"
                checked={form.freeRevisionUsed}
                onCheckedChange={(checked) =>
                  setForm({ ...form, freeRevisionUsed: checked === true })
                }
              />
              <label htmlFor="revision" className="text-sm">
                Revisão gratuita já utilizada
              </label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="consent"
                checked={form.photoConsent}
                onCheckedChange={(checked) => setForm({ ...form, photoConsent: checked === true })}
              />
              <label htmlFor="consent" className="text-sm">
                Consentimento para uso da foto registrado
              </label>
            </div>
            <AreaField
              label="Observações"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
            <div className="sm:col-span-2">
              <FormError message={error} />
            </div>
            <div className="flex justify-end gap-2 sm:col-span-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={save.isPending}>
                Registrar pedido
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={!!photoUrl} onOpenChange={(value) => !value && setPhotoUrl(undefined)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Foto enviada para personalização</DialogTitle>
            <DialogDescription>
              Link temporário e privado, disponível por 60 segundos.
            </DialogDescription>
          </DialogHeader>
          {photoUrl && (
            <img
              src={photoUrl}
              alt="Foto privada enviada pelo cliente"
              className="max-h-[70vh] w-full rounded-2xl object-contain"
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
