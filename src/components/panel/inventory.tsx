import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Boxes, ArrowDownToLine, ArrowUpFromLine, Pencil, Plus, History } from "lucide-react";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AreaField, Field, FormError, NumberField, TextField } from "@/components/form-fields";
import { localPanelActions } from "@/lib/local-panel";
import { formatDate, formatMoney, type InventoryItem } from "@/lib/business";
import { PageHeader, PanelSection, StatCard, usePanelData, usePanelRefresh } from "./common";

const categoryLabels: Record<string, string> = {
  filament: "Filamento",
  component: "Componente",
  packaging: "Embalagem",
  finished: "Produto pronto",
  prototype: "Teste / protótipo",
};
const movementLabels: Record<string, string> = {
  entry: "Entrada",
  consumption: "Consumo",
  adjustment: "Ajuste",
  loss: "Perda",
};
type ItemForm = {
  id?: string;
  name: string;
  category: "filament" | "component" | "packaging" | "finished" | "prototype";
  materialType: string;
  color: string;
  manufacturer: string;
  unit: "g" | "un";
  quantityPurchased: string;
  quantityRemaining: string;
  minimumQuantity: string;
  totalCost: string;
  notes: string;
};
const blank: ItemForm = {
  name: "",
  category: "filament",
  materialType: "PLA",
  color: "",
  manufacturer: "",
  unit: "g",
  quantityPurchased: "",
  quantityRemaining: "",
  minimumQuantity: "",
  totalCost: "",
  notes: "",
};

export function InventoryPage() {
  const data = usePanelData();
  const refresh = usePanelRefresh();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<ItemForm>(blank);
  const [error, setError] = useState<string>();
  const [movementItem, setMovementItem] = useState<InventoryItem>();
  const [movement, setMovement] = useState({ movementType: "entry", quantity: "", reason: "" });
  const save = useMutation({
    mutationFn: localPanelActions.saveInventoryItem,
    onSuccess: async () => {
      setOpen(false);
      await refresh();
      toast.success("Item de estoque salvo.");
    },
    onError: () => setError("Não foi possível salvar. Os dados continuam no formulário."),
  });
  const move = useMutation({
    mutationFn: localPanelActions.addInventoryMovement,
    onSuccess: async () => {
      setMovementItem(undefined);
      await refresh();
      toast.success("Movimentação registrada e saldo atualizado.");
    },
    onError: () => setError("Não foi possível movimentar. Confira se há quantidade suficiente."),
  });
  const low = data.inventory.filter(
    (item) => item.minimum_quantity !== null && item.quantity_remaining <= item.minimum_quantity,
  );
  const filament = data.inventory
    .filter((item) => item.category === "filament")
    .reduce((sum, item) => sum + item.quantity_remaining, 0);
  const units = data.inventory
    .filter((item) => item.unit === "un")
    .reduce((sum, item) => sum + item.quantity_remaining, 0);

  function edit(item: InventoryItem) {
    setForm({
      id: item.id,
      name: item.name,
      category: item.category as ItemForm["category"],
      materialType: item.material_type ?? "",
      color: item.color ?? "",
      manufacturer: item.manufacturer ?? "",
      unit: item.unit as "g" | "un",
      quantityPurchased: String(item.quantity_purchased),
      quantityRemaining: String(item.quantity_remaining),
      minimumQuantity: item.minimum_quantity?.toString() ?? "",
      totalCost: item.total_cost?.toString() ?? "",
      notes: item.notes ?? "",
    });
    setOpen(true);
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    setError(undefined);
    const purchased = Number(form.quantityPurchased);
    const remaining = Number(form.quantityRemaining);
    if (
      !form.name ||
      purchased < 0 ||
      remaining < 0 ||
      !Number.isFinite(purchased) ||
      !Number.isFinite(remaining)
    ) {
      setError("Preencha nome e quantidades válidas.");
      return;
    }
    save.mutate({
      data: {
        ...(form.id ? { id: form.id } : {}),
        name: form.name,
        category: form.category,
        materialType: form.materialType || null,
        color: form.color || null,
        manufacturer: form.manufacturer || null,
        unit: form.unit,
        quantityPurchased: purchased,
        quantityRemaining: remaining,
        minimumQuantity: form.minimumQuantity ? Number(form.minimumQuantity) : null,
        totalCost: form.totalCost ? Number(form.totalCost) : null,
        notes: form.notes || null,
      },
    });
  }
  function submitMovement(event: FormEvent) {
    event.preventDefault();
    if (!movementItem) return;
    setError(undefined);
    const quantity = Number(movement.quantity);
    if (!quantity || !movement.reason.trim()) {
      setError("Informe quantidade e motivo.");
      return;
    }
    move.mutate({
      data: {
        itemId: movementItem.id,
        movementType: movement.movementType as "entry" | "consumption" | "adjustment" | "loss",
        quantity,
        reason: movement.reason,
      },
    });
  }

  return (
    <>
      <PageHeader
        eyebrow="estoque e materiais"
        title="O que você tem disponível"
        description="Filamentos em gramas, componentes, embalagens e protótipos separados do estoque vendável."
        action={
          <Button
            onClick={() => {
              setForm(blank);
              setError(undefined);
              setOpen(true);
            }}
          >
            <Plus />
            <span className="hidden sm:inline">Novo material</span>
          </Button>
        }
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Filamento restante"
          value={`${filament.toLocaleString("pt-BR")} g`}
          detail="Soma dos filamentos cadastrados"
          icon={<Boxes />}
          tone="sage"
        />
        <StatCard
          label="Itens em unidades"
          value={units.toLocaleString("pt-BR")}
          detail="Componentes, embalagens e produtos"
          icon={<Boxes />}
        />
        <StatCard
          label="Estoque baixo"
          value={low.length}
          detail="Itens no limite mínimo ou abaixo dele"
          icon={<ArrowDownToLine />}
        />
      </div>
      <div className="mt-6">
        <PanelSection
          title="Itens cadastrados"
          description="O consumo por pedido não é baixado automaticamente; registre cada movimentação."
        >
          {data.inventory.length === 0 ? (
            <div className="py-10 text-center">
              <Boxes className="mx-auto mb-3 size-8 text-muted-foreground" />
              <p className="font-semibold">Nenhum material cadastrado</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Cadastre filamentos, argolas, mosquetões ou embalagens quando houver dados reais.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead>Categoria</TableHead>
                    <TableHead>Disponível</TableHead>
                    <TableHead>Mínimo</TableHead>
                    <TableHead>Custo total</TableHead>
                    <TableHead>
                      <span className="sr-only">Ações</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.inventory.map((item) => {
                    const isLow =
                      item.minimum_quantity !== null &&
                      item.quantity_remaining <= item.minimum_quantity;
                    return (
                      <TableRow key={item.id}>
                        <TableCell className="min-w-[180px]">
                          <p className="font-semibold">{item.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {[item.material_type, item.color, item.manufacturer]
                              .filter(Boolean)
                              .join(" · ") || "Sem detalhes"}
                          </p>
                        </TableCell>
                        <TableCell>{categoryLabels[item.category]}</TableCell>
                        <TableCell>
                          <span className={isLow ? "font-bold text-primary" : "font-bold"}>
                            {item.quantity_remaining.toLocaleString("pt-BR")} {item.unit}
                          </span>
                          {isLow && <p className="text-xs text-primary">Estoque baixo</p>}
                        </TableCell>
                        <TableCell>
                          {item.minimum_quantity === null
                            ? "Não definido"
                            : `${item.minimum_quantity} ${item.unit}`}
                        </TableCell>
                        <TableCell>{formatMoney(item.total_cost)}</TableCell>
                        <TableCell>
                          <div className="flex justify-end">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setMovementItem(item);
                                setMovement({ movementType: "entry", quantity: "", reason: "" });
                                setError(undefined);
                              }}
                            >
                              <ArrowUpFromLine />
                              Movimentar
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => edit(item)}
                              aria-label={`Editar ${item.name}`}
                            >
                              <Pencil />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </PanelSection>
      </div>
      <div className="mt-6">
        <PanelSection
          title="Histórico de movimentações"
          description="Entradas, consumos, ajustes e perdas mais recentes."
        >
          {data.movements.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Nenhuma movimentação registrada.
            </p>
          ) : (
            <div className="divide-y">
              {data.movements.slice(0, 20).map((item) => {
                const stock = data.inventory.find((candidate) => candidate.id === item.item_id);
                return (
                  <div key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{stock?.name ?? "Item removido"}</p>
                      <p className="text-xs text-muted-foreground">
                        {movementLabels[item.movement_type]} · {item.reason} ·{" "}
                        {formatDate(item.created_at)}
                      </p>
                    </div>
                    <p className="font-bold">
                      {item.quantity > 0 &&
                      item.movement_type !== "consumption" &&
                      item.movement_type !== "loss"
                        ? "+"
                        : "−"}
                      {Math.abs(item.quantity).toLocaleString("pt-BR")} {stock?.unit ?? ""}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </PanelSection>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{form.id ? "Editar material" : "Novo material"}</DialogTitle>
            <DialogDescription>
              Para alterar o disponível de um item já cadastrado, use Movimentar.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Nome"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Field label="Categoria">
              <Select
                value={form.category}
                onValueChange={(value: ItemForm["category"]) =>
                  setForm({ ...form, category: value, unit: value === "filament" ? "g" : "un" })
                }
              >
                <SelectTrigger className="min-h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(categoryLabels).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <TextField
              label="Material (PLA, PETG…)"
              value={form.materialType}
              onChange={(e) => setForm({ ...form, materialType: e.target.value })}
            />
            <TextField
              label="Cor"
              value={form.color}
              onChange={(e) => setForm({ ...form, color: e.target.value })}
            />
            <TextField
              label="Fabricante (opcional)"
              value={form.manufacturer}
              onChange={(e) => setForm({ ...form, manufacturer: e.target.value })}
            />
            <Field label="Unidade">
              <Select
                value={form.unit}
                onValueChange={(value: "g" | "un") => setForm({ ...form, unit: value })}
              >
                <SelectTrigger className="min-h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="g">Gramas (g)</SelectItem>
                  <SelectItem value="un">Unidades (un)</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            {!form.id && (
              <>
                <NumberField
                  label="Quantidade comprada"
                  required
                  value={form.quantityPurchased}
                  onChange={(e) => setForm({ ...form, quantityPurchased: e.target.value })}
                />
                <NumberField
                  label="Quantidade disponível"
                  required
                  value={form.quantityRemaining}
                  onChange={(e) => setForm({ ...form, quantityRemaining: e.target.value })}
                />
              </>
            )}
            <NumberField
              label="Estoque mínimo"
              value={form.minimumQuantity}
              onChange={(e) => setForm({ ...form, minimumQuantity: e.target.value })}
            />
            <NumberField
              label="Custo total (R$)"
              value={form.totalCost}
              onChange={(e) => setForm({ ...form, totalCost: e.target.value })}
            />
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
                Salvar material
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={!!movementItem} onOpenChange={(value) => !value && setMovementItem(undefined)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Movimentar {movementItem?.name}</DialogTitle>
            <DialogDescription>
              A quantidade disponível será atualizada pela movimentação.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitMovement} className="space-y-4">
            <Field label="Tipo de movimentação">
              <Select
                value={movement.movementType}
                onValueChange={(value) => setMovement({ ...movement, movementType: value })}
              >
                <SelectTrigger className="min-h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(movementLabels).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <NumberField
              label={`Quantidade em ${movementItem?.unit ?? "un"}`}
              hint="Para ajuste, use valor negativo para reduzir ou positivo para aumentar."
              required
              value={movement.quantity}
              onChange={(e) => setMovement({ ...movement, quantity: e.target.value })}
            />
            <TextField
              label="Motivo"
              required
              value={movement.reason}
              onChange={(e) => setMovement({ ...movement, reason: e.target.value })}
              placeholder="Ex.: consumo em protótipo"
            />
            <FormError message={error} />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setMovementItem(undefined)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={move.isPending}>
                Registrar movimentação
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
