import { useState, type ChangeEvent, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Copy, ImageIcon, Pencil, Plus, Archive, PackageOpen } from "lucide-react";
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
import { AreaField, Field, FormError, NumberField, TextField } from "@/components/form-fields";
import { localPanelActions } from "@/lib/local-panel";
import {
  collectionLabels,
  estimatedProductCost,
  formatDate,
  formatMoney,
  productImageKey,
  statusLabels,
  stringList,
  templateContent,
  type CatalogTemplate,
  type Product,
} from "@/lib/business";
import { conceptImage } from "@/lib/media";
import { PageHeader, StatusBadge, usePanelData, usePanelRefresh } from "./common";
import { ReferenceLibrary } from "./reference-library";

type CatalogItem =
  | { key: string; product: Product; template?: never }
  | { key: string; template: CatalogTemplate; product?: never };
type FormState = {
  id?: string;
  templateId?: string;
  name: string;
  description: string;
  collection: "PETS" | "VOLTA ÀS AULAS";
  category: string;
  kind: "product" | "kit";
  status: "idea" | "prototype" | "approved" | "published" | "archived";
  productType: "printed_3d";
  imageUrl: string;
  photoUrls: string;
  material: string;
  color: string;
  filamentGrams: string;
  printMinutes: string;
  pieceCount: string;
  manualMinutes: string;
  componentNotes: string;
  materialCost: string;
  finishingCost: string;
  packagingCost: string;
  otherCost: string;
  measuredCost: string;
  estimatedCostMin: string;
  estimatedCostMax: string;
  salePrice: string;
  individualPrice: string;
  variations: string;
  personalizationFields: string;
  dimensions: string;
  productionTime: string;
  usageLimits: string;
  safetyNotes: string;
  pendingTests: string;
  kitContents: string;
  packagingNotes: string;
  shippingNotes: string;
};

const blank: FormState = {
  name: "",
  description: "",
  collection: "PETS",
  category: "",
  kind: "product",
  status: "idea",
  productType: "printed_3d",
  imageUrl: "",
  photoUrls: "",
  material: "",
  color: "",
  filamentGrams: "",
  printMinutes: "",
  pieceCount: "",
  manualMinutes: "",
  componentNotes: "",
  materialCost: "",
  finishingCost: "",
  packagingCost: "",
  otherCost: "",
  measuredCost: "",
  estimatedCostMin: "",
  estimatedCostMax: "",
  salePrice: "",
  individualPrice: "",
  variations: "",
  personalizationFields: "Primeiro nome\nEscolha de cor",
  dimensions: "",
  productionTime: "",
  usageLimits: "",
  safetyNotes: "",
  pendingTests: "",
  kitContents: "",
  packagingNotes: "",
  shippingNotes: "",
};

function contentString(content: Record<string, unknown>, key: string) {
  const value = content[key];
  return typeof value === "string" ? value : "";
}
function fromTemplate(template: CatalogTemplate): FormState {
  const content = templateContent(template);
  return {
    ...blank,
    templateId: template.id,
    name: template.name,
    description: template.description,
    collection: template.collection as FormState["collection"],
    kind: template.kind as FormState["kind"],
    status: template.status as FormState["status"],
    category: contentString(content, "category"),
    productType: "printed_3d",
    usageLimits: contentString(content, "usage_limits"),
    pendingTests: contentString(content, "pending_tests"),
    kitContents: stringList(content["kit_contents"]).join("\n"),
  };
}
function fromProduct(product: Product): FormState {
  const photos = product as Product & { photo_urls?: string[] };
  return {
    id: product.id,
    ...(product.template_id ? { templateId: product.template_id } : {}),
    name: product.name,
    description: product.description,
    collection: product.collection as FormState["collection"],
    category: product.category,
    kind: product.kind as FormState["kind"],
    status: product.status as FormState["status"],
    productType: "printed_3d",
    imageUrl: product.image_url ?? "",
    photoUrls: (photos.photo_urls ?? []).join("\n"),
    material: product.material ?? "",
    color: product.color ?? "",
    filamentGrams: product.filament_grams?.toString() ?? "",
    printMinutes: product.print_minutes?.toString() ?? "",
    pieceCount: product.piece_count?.toString() ?? "",
    manualMinutes: product.manual_minutes?.toString() ?? "",
    componentNotes: product.component_notes ?? "",
    materialCost: product.material_cost?.toString() ?? "",
    finishingCost: product.finishing_cost?.toString() ?? "",
    packagingCost: product.packaging_cost?.toString() ?? "",
    otherCost: product.other_cost?.toString() ?? "",
    measuredCost: product.measured_cost?.toString() ?? "",
    estimatedCostMin: product.estimated_cost_min?.toString() ?? "",
    estimatedCostMax: product.estimated_cost_max?.toString() ?? "",
    salePrice: product.sale_price?.toString() ?? "",
    individualPrice: product.individual_price?.toString() ?? "",
    variations: stringList(product.variations).join("\n"),
    personalizationFields: stringList(product.personalization_fields).join("\n"),
    dimensions: product.dimensions ?? "",
    productionTime: product.production_time ?? "",
    usageLimits: product.usage_limits ?? "",
    safetyNotes: product.safety_notes ?? "",
    pendingTests: product.pending_tests ?? "",
    kitContents: stringList(product.kit_contents).join("\n"),
    packagingNotes: product.packaging_notes ?? "",
    shippingNotes: product.shipping_notes ?? "",
  };
}
function nullableNumber(value: string) {
  return value.trim() === "" ? null : Number(value);
}
function lines(value: string) {
  return value
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function readImage(event: ChangeEvent<HTMLInputElement>, onLoad: (value: string) => void) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === "string") onLoad(reader.result);
  };
  reader.readAsDataURL(file);
}

export function CatalogPage({
  collection,
  status,
  onFilters,
}: {
  collection: string;
  status: string;
  onFilters: (collection: string, status: string) => void;
}) {
  const data = usePanelData();
  const refresh = usePanelRefresh();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(blank);
  const [error, setError] = useState<string>();
  const save = useMutation({
    mutationFn: localPanelActions.saveProduct,
    onSuccess: async () => {
      setOpen(false);
      await refresh();
      toast.success("Produto ou kit salvo como rascunho, conforme o status escolhido.");
    },
    onError: () => setError("Não foi possível salvar. Os dados digitados continuam no formulário."),
  });
  const archive = useMutation({
    mutationFn: localPanelActions.archiveProduct,
    onSuccess: async () => {
      await refresh();
      toast.success("Item arquivado.");
    },
  });
  const items: CatalogItem[] = [
    ...data.products.map((product) => ({ key: `product-${product.id}`, product }) as CatalogItem),
    ...data.templates
      .filter((template) => !data.products.some((product) => product.template_id === template.id))
      .map((template) => ({ key: `template-${template.id}`, template }) as CatalogItem),
  ];
  const filtered = items.filter((item) => {
    const source = item.product ?? item.template;
    return (
      (collection === "all" || source.collection === collection) &&
      (status === "all" || source.status === status)
    );
  });
  const estimated = estimatedProductCost({
    material_cost: nullableNumber(form.materialCost),
    finishing_cost: nullableNumber(form.finishingCost),
    packaging_cost: nullableNumber(form.packagingCost),
    other_cost: nullableNumber(form.otherCost),
  });

  function edit(item: CatalogItem) {
    setForm(item.product ? fromProduct(item.product) : fromTemplate(item.template));
    setError(undefined);
    setOpen(true);
  }
  function duplicate(item: CatalogItem) {
    const source = item.product ? fromProduct(item.product) : fromTemplate(item.template);
    const { id: _id, templateId: _templateId, ...rest } = source;
    setForm({ ...rest, name: `${source.name} (cópia)`, status: "idea" });
    setOpen(true);
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    setError(undefined);
    if (!form.name.trim() || !form.category.trim()) {
      setError("Preencha pelo menos nome e categoria.");
      return;
    }
    save.mutate({
      data: {
        ...(form.id ? { id: form.id } : {}),
        templateId: form.templateId ?? null,
        name: form.name,
        description: form.description,
        collection: form.collection,
        category: form.category,
        kind: form.kind,
        status: form.status,
        productType: form.productType,
        imageUrl: form.imageUrl || null,
        photoUrls: lines(form.photoUrls),
        material: form.material || null,
        color: form.color || null,
        filamentGrams: nullableNumber(form.filamentGrams),
        printMinutes:
          nullableNumber(form.printMinutes) === null ? null : Math.round(Number(form.printMinutes)),
        pieceCount:
          nullableNumber(form.pieceCount) === null ? null : Math.round(Number(form.pieceCount)),
        manualMinutes:
          nullableNumber(form.manualMinutes) === null
            ? null
            : Math.round(Number(form.manualMinutes)),
        componentNotes: form.componentNotes || null,
        materialCost: nullableNumber(form.materialCost),
        finishingCost: nullableNumber(form.finishingCost),
        packagingCost: nullableNumber(form.packagingCost),
        otherCost: nullableNumber(form.otherCost),
        measuredCost: nullableNumber(form.measuredCost),
        estimatedCostMin: nullableNumber(form.estimatedCostMin),
        estimatedCostMax: nullableNumber(form.estimatedCostMax),
        costEstimate: nullableNumber(form.measuredCost) === null,
        salePrice: nullableNumber(form.salePrice),
        individualPrice: nullableNumber(form.individualPrice),
        variations: lines(form.variations),
        personalizationFields: lines(form.personalizationFields),
        dimensions: form.dimensions || null,
        productionTime: form.productionTime || null,
        usageLimits: form.usageLimits || null,
        safetyNotes: form.safetyNotes || null,
        pendingTests: form.pendingTests || null,
        kitContents: lines(form.kitContents),
        packagingNotes: form.packagingNotes,
        shippingNotes: form.shippingNotes,
      },
    });
  }

  return (
    <>
      <PageHeader
        eyebrow="produtos e kits"
        title="Catálogo em construção"
        description="As ideias do briefing começam como rascunho. Edite, duplique e publique somente depois dos testes."
        action={
          <Button
            onClick={() => {
              setForm(blank);
              setError(undefined);
              setOpen(true);
            }}
          >
            <Plus />
            <span className="hidden sm:inline">Novo produto ou kit</span>
          </Button>
        }
      />
      <div className="mb-6 flex flex-col gap-3 rounded-3xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          <strong className="text-foreground">{filtered.length}</strong> itens exibidos · nenhum
          preço ou prazo foi preenchido automaticamente
        </p>
        <div className="flex gap-2">
          <Select value={collection} onValueChange={(value) => onFilters(value, status)}>
            <SelectTrigger className="w-[160px] bg-background" aria-label="Filtrar coleção">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as coleções</SelectItem>
              <SelectItem value="PETS">Pets</SelectItem>
              <SelectItem value="VOLTA ÀS AULAS">Volta às aulas</SelectItem>
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={(value) => onFilters(collection, value)}>
            <SelectTrigger className="w-[150px] bg-background" aria-label="Filtrar status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os status</SelectItem>
              {Object.entries(statusLabels)
                .filter(([key]) =>
                  ["idea", "prototype", "approved", "published", "archived"].includes(key),
                )
                .map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="mb-6">
        <ReferenceLibrary />
      </div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {filtered.map((item) => {
          const source = item.product ?? item.template;
          const isTemplate = !item.product;
          return (
            <article
              key={item.key}
              className="group overflow-hidden rounded-3xl border bg-card card-shadow"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                {item.product?.image_url ? (
                  <img
                    src={item.product.image_url}
                    alt={source.name}
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                ) : item.product?.pending_tests ? (
                  <div className="grid size-full place-items-center bg-muted p-6 text-center">
                    <div>
                      <ImageIcon className="mx-auto size-8 text-muted-foreground" />
                      <p className="mt-3 text-sm font-semibold">Foto própria pendente</p>
                    </div>
                  </div>
                ) : (
                  <img
                    src={conceptImage(productImageKey(source))}
                    alt={`Conceito visual de ${source.name}`}
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                )}
                <span className="absolute left-3 top-3 rounded-full bg-card/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide">
                  {item.product?.image_url
                    ? "Imagem cadastrada"
                    : item.product?.pending_tests
                      ? "Foto pendente"
                      : "Imagem de conceito"}
                </span>
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge status={source.status} />
                  <span className="text-xs font-semibold text-muted-foreground">
                    {source.kind === "kit" ? "Kit" : collectionLabels[source.collection]}
                  </span>
                </div>
                <h2 className="mt-3 text-xl font-extrabold">{source.name}</h2>
                <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-relaxed text-muted-foreground">
                  {source.description}
                </p>
                <div className="mt-4 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Preço de venda</p>
                    <p className="font-bold">
                      {item.product?.sale_price !== null && item.product?.sale_price !== undefined
                        ? formatMoney(item.product.sale_price)
                        : "A definir"}
                    </p>
                  </div>
                  {isTemplate && (
                    <span className="text-xs text-muted-foreground">Ideia do briefing</span>
                  )}
                </div>
                {item.product?.cost_estimate && (
                  <p className="mt-3 rounded-xl bg-warning/60 px-3 py-2 text-xs text-warning-foreground">
                    Estimativa provisória:{" "}
                    {item.product.estimated_cost_min !== null &&
                    item.product.estimated_cost_max !== null
                      ? `${formatMoney(item.product.estimated_cost_min)}–${formatMoney(
                          item.product.estimated_cost_max,
                        )}`
                      : "faixa a confirmar"}
                  </p>
                )}
                <div className="mt-5 flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => edit(item)}>
                    <Pencil />
                    Editar
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => duplicate(item)}
                    aria-label={`Duplicar ${source.name}`}
                  >
                    <Copy />
                  </Button>
                  {item.product && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => {
                        if (window.confirm(`Arquivar “${source.name}”?`))
                          archive.mutate({ data: { id: source.id } });
                      }}
                      aria-label={`Arquivar ${source.name}`}
                    >
                      <Archive />
                    </Button>
                  )}
                </div>
                {item.product && (
                  <p className="mt-3 text-[11px] text-muted-foreground">
                    Atualizado em {formatDate(item.product.updated_at)}
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[94vh] max-w-4xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {form.id ? "Editar produto ou kit" : "Cadastrar produto ou kit"}
            </DialogTitle>
            <DialogDescription>
              Campos sem informação ficam como “Dados incompletos”. Nada é calculado com valores
              inventados.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-7">
            <section className="grid gap-4 sm:grid-cols-2">
              <TextField
                label="Nome"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <TextField
                label="Categoria"
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              />
              <Field label="Coleção">
                <Select
                  value={form.collection}
                  onValueChange={(value: FormState["collection"]) =>
                    setForm({ ...form, collection: value })
                  }
                >
                  <SelectTrigger className="min-h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PETS">Pets</SelectItem>
                    <SelectItem value="VOLTA ÀS AULAS">Volta às aulas</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Status">
                <Select
                  value={form.status}
                  onValueChange={(value: FormState["status"]) =>
                    setForm({ ...form, status: value })
                  }
                >
                  <SelectTrigger className="min-h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["idea", "prototype", "approved", "published", "archived"].map((key) => (
                      <SelectItem key={key} value={key}>
                        {statusLabels[key]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Tipo de item">
                <Select
                  value={form.kind}
                  onValueChange={(value: FormState["kind"]) => setForm({ ...form, kind: value })}
                >
                  <SelectTrigger className="min-h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="product">Produto</SelectItem>
                    <SelectItem value="kit">Kit</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Composição">
                <div className="flex min-h-11 items-center rounded-md border bg-muted px-3 text-sm font-semibold">
                  Impresso em 3D
                </div>
              </Field>
              <AreaField
                className="sm:col-span-2"
                label="Descrição"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
              <TextField
                className="sm:col-span-2"
                label="Endereço da imagem (opcional)"
                hint="Se estiver vazio, a prévia usa uma imagem de conceito identificada."
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              />
              <div className="sm:col-span-2">
                <Field label="Upload da foto principal">
                  <input
                    type="file"
                    accept="image/*"
                    className="block w-full text-sm"
                    onChange={(event) =>
                      readImage(event, (imageUrl) => setForm({ ...form, imageUrl }))
                    }
                  />
                </Field>
              </div>
              <AreaField
                className="sm:col-span-2"
                label="Fotos secundárias / variações (uma por linha)"
                hint="Use upload local ou cole URLs/dataURL."
                value={form.photoUrls}
                onChange={(e) => setForm({ ...form, photoUrls: e.target.value })}
              />
              <div className="sm:col-span-2">
                <Field label="Adicionar foto secundária">
                  <input
                    type="file"
                    accept="image/*"
                    className="block w-full text-sm"
                    onChange={(event) =>
                      readImage(event, (photoUrl) =>
                        setForm({
                          ...form,
                          photoUrls: [...lines(form.photoUrls), photoUrl].join("\n"),
                        }),
                      )
                    }
                  />
                </Field>
              </div>
            </section>
            <section className="rounded-2xl bg-muted p-4">
              <h3 className="mb-4 font-bold">Embalagem e envio</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <AreaField
                  label="Embalagem"
                  hint="Informe tipo, tamanho, itens inclusos e quando é para presente."
                  value={form.packagingNotes}
                  onChange={(e) => setForm({ ...form, packagingNotes: e.target.value })}
                />
                <AreaField
                  label="Envio"
                  hint="Frete cobrado à parte; informe prazo, embalagem e condições."
                  value={form.shippingNotes}
                  onChange={(e) => setForm({ ...form, shippingNotes: e.target.value })}
                />
              </div>
            </section>
            <section className="rounded-2xl bg-muted p-4">
              <h3 className="mb-4 font-bold">Produção e personalização</h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <TextField
                  label="Material / filamento"
                  value={form.material}
                  onChange={(e) => setForm({ ...form, material: e.target.value })}
                />
                <TextField
                  label="Cor"
                  value={form.color}
                  onChange={(e) => setForm({ ...form, color: e.target.value })}
                />
                <NumberField
                  label="Filamento (g)"
                  value={form.filamentGrams}
                  onChange={(e) => setForm({ ...form, filamentGrams: e.target.value })}
                />
                <NumberField
                  label="Tempo de impressão (min)"
                  value={form.printMinutes}
                  onChange={(e) => setForm({ ...form, printMinutes: e.target.value })}
                />
                <NumberField
                  label="Quantidade de peças"
                  value={form.pieceCount}
                  onChange={(e) => setForm({ ...form, pieceCount: e.target.value })}
                />
                <NumberField
                  label="Trabalho manual (min)"
                  value={form.manualMinutes}
                  onChange={(e) => setForm({ ...form, manualMinutes: e.target.value })}
                />
                <TextField
                  className="sm:col-span-3"
                  label="Componentes comprados"
                  value={form.componentNotes}
                  onChange={(e) => setForm({ ...form, componentNotes: e.target.value })}
                />
                <AreaField
                  label="Variações (uma por linha)"
                  value={form.variations}
                  onChange={(e) => setForm({ ...form, variations: e.target.value })}
                />
                <AreaField
                  label="Campos de personalização"
                  value={form.personalizationFields}
                  onChange={(e) => setForm({ ...form, personalizationFields: e.target.value })}
                />
                <AreaField
                  label="Conteúdo do kit (um por linha)"
                  value={form.kitContents}
                  onChange={(e) => setForm({ ...form, kitContents: e.target.value })}
                />
              </div>
            </section>
            <section>
              <h3 className="mb-4 font-bold">Custos e preço</h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <NumberField
                  label="Custo de material (R$)"
                  value={form.materialCost}
                  onChange={(e) => setForm({ ...form, materialCost: e.target.value })}
                />
                <NumberField
                  label="Acabamento (R$)"
                  value={form.finishingCost}
                  onChange={(e) => setForm({ ...form, finishingCost: e.target.value })}
                />
                <NumberField
                  label="Embalagem (R$)"
                  value={form.packagingCost}
                  onChange={(e) => setForm({ ...form, packagingCost: e.target.value })}
                />
                <NumberField
                  label="Outros custos (R$)"
                  value={form.otherCost}
                  onChange={(e) => setForm({ ...form, otherCost: e.target.value })}
                />
                <NumberField
                  label="Custo medido (R$)"
                  value={form.measuredCost}
                  onChange={(e) => setForm({ ...form, measuredCost: e.target.value })}
                />
                <div className="grid gap-4 sm:col-span-2 sm:grid-cols-2">
                  <NumberField
                    label="Custo estimado mínimo (R$)"
                    value={form.estimatedCostMin}
                    onChange={(e) =>
                      setForm({ ...form, estimatedCostMin: e.target.value })
                    }
                  />
                  <NumberField
                    label="Custo estimado máximo (R$)"
                    value={form.estimatedCostMax}
                    onChange={(e) =>
                      setForm({ ...form, estimatedCostMax: e.target.value })
                    }
                  />
                </div>
                <NumberField
                  label="Preço de venda (R$)"
                  value={form.salePrice}
                  onChange={(e) => setForm({ ...form, salePrice: e.target.value })}
                />
                {form.kind === "kit" && (
                  <NumberField
                    label="Soma avulsa do kit (R$)"
                    value={form.individualPrice}
                    onChange={(e) => setForm({ ...form, individualPrice: e.target.value })}
                  />
                )}
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-muted p-3 text-sm">
                  Custo estimado
                  <br />
                  <strong>{formatMoney(estimated)}</strong>
                </div>
                <div className="rounded-xl bg-muted p-3 text-sm">
                  Custo medido
                  <br />
                  <strong>{formatMoney(nullableNumber(form.measuredCost))}</strong>
                </div>
                <div className="rounded-xl bg-muted p-3 text-sm">
                  Preço de venda
                  <br />
                  <strong>{formatMoney(nullableNumber(form.salePrice))}</strong>
                </div>
              </div>
            </section>
            <section className="grid gap-4 sm:grid-cols-2">
              <TextField
                label="Medidas"
                value={form.dimensions}
                onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
              />
              <TextField
                label="Prazo de produção"
                value={form.productionTime}
                onChange={(e) => setForm({ ...form, productionTime: e.target.value })}
              />
              <AreaField
                label="Limites de uso"
                value={form.usageLimits}
                onChange={(e) => setForm({ ...form, usageLimits: e.target.value })}
              />
              <AreaField
                label="Segurança e observações"
                value={form.safetyNotes}
                onChange={(e) => setForm({ ...form, safetyNotes: e.target.value })}
              />
              <AreaField
                className="sm:col-span-2"
                label="Testes pendentes"
                value={form.pendingTests}
                onChange={(e) => setForm({ ...form, pendingTests: e.target.value })}
              />
            </section>
            <FormError message={error} />
            <div className="sticky bottom-0 -mx-6 flex justify-end gap-2 border-t bg-background p-4">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={save.isPending}>
                {save.isPending ? "Salvando…" : "Salvar item"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
