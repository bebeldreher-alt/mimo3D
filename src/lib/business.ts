import type { Database } from "@/integrations/supabase/types";

export type Product = Database["public"]["Tables"]["products"]["Row"] & {
  estimated_cost_min?: number | null;
  estimated_cost_max?: number | null;
  cost_estimate?: boolean;
  packaging_notes?: string | null;
  shipping_notes?: string | null;
};
export type CatalogTemplate = Database["public"]["Tables"]["catalog_templates"]["Row"];
export type FinancialEntry = Database["public"]["Tables"]["financial_entries"]["Row"] & {
  recurrence?: "none" | "monthly";
  source_key?: string | null;
};
export type InventoryItem = Database["public"]["Tables"]["inventory_items"]["Row"];
export type InventoryMovement = Database["public"]["Tables"]["inventory_movements"]["Row"];
export type Client = Database["public"]["Tables"]["clients"]["Row"];
export type Order = Database["public"]["Tables"]["orders"]["Row"];
export type OrderItem = Database["public"]["Tables"]["order_items"]["Row"];
export type Goal = Database["public"]["Tables"]["goals"]["Row"];
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type AppSettings = Database["public"]["Tables"]["app_settings"]["Row"];
export type StorefrontContent = Database["public"]["Tables"]["storefront_content"]["Row"];
export type OrderRequest = Database["public"]["Tables"]["order_requests"]["Row"];

export type AssetPayment = {
  id: string;
  payment_date: string;
  amount: number;
  note: string | null;
};

export type AssetPlan = {
  id: string;
  name: string;
  kind: "printer" | "asset" | "goal";
  total_amount: number;
  installment_count?: number;
  installment_amount?: number;
  paid_installments?: number;
  payments: AssetPayment[];
  created_at: string;
  updated_at: string;
};

export type PanelData = {
  profile: Profile | null;
  settings: AppSettings | null;
  storefront: StorefrontContent | null;
  templates: CatalogTemplate[];
  products: Product[];
  finances: FinancialEntry[];
  inventory: InventoryItem[];
  movements: InventoryMovement[];
  clients: Client[];
  orders: Order[];
  orderItems: OrderItem[];
  goals: Goal[];
  requests: OrderRequest[];
  assetPlans?: AssetPlan[];
};

export const statusLabels: Record<string, string> = {
  idea: "Ideia",
  prototype: "Em protótipo",
  approved: "Aprovado",
  published: "Publicado",
  archived: "Arquivado",
  draft: "Rascunho",
  active: "Ativa",
  cash_saved: "Dinheiro guardado em caixa",
  revenue: "Faturamento",
  profit: "Lucro",
};

export const orderStatusLabels: Record<string, string> = {
  awaiting_proof: "Aguardando arte",
  awaiting_approval: "Aguardando aprovação",
  approved: "Aprovado para imprimir",
  printing: "Na fila de impressão",
  finishing: "Acabamento",
  shipped: "Enviado",
  completed: "Concluído",
  cancelled: "Cancelado",
};

export const collectionLabels: Record<string, string> = {
  PETS: "Pets",
  "VOLTA ÀS AULAS": "Volta às aulas",
};

export function formatMoney(value: number | null | undefined, currency = "BRL") {
  if (value === null || value === undefined || Number.isNaN(value)) return "Dados incompletos";
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency }).format(value);
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "Não informado";
  const date = value.includes("T") ? new Date(value) : new Date(`${value}T12:00:00`);
  return new Intl.DateTimeFormat("pt-BR").format(date);
}

export function calculateBalance(
  openingBalance: number,
  entries: Pick<FinancialEntry, "entry_type" | "amount">[],
) {
  return entries.reduce((balance, entry) => {
    if (entry.entry_type === "income") return balance + entry.amount;
    if (entry.entry_type === "expense") return balance - entry.amount;
    return balance;
  }, openingBalance);
}

export function sumEntries(
  entries: Pick<FinancialEntry, "entry_type" | "amount">[],
  type: "income" | "expense",
) {
  return entries
    .filter((entry) => entry.entry_type === type)
    .reduce((total, entry) => total + entry.amount, 0);
}

export function estimatedProductCost(
  product: Pick<Product, "material_cost" | "finishing_cost" | "packaging_cost" | "other_cost">,
) {
  const values = [
    product.material_cost,
    product.finishing_cost,
    product.packaging_cost,
    product.other_cost,
  ];
  if (values.some((value) => value === null || value === undefined)) return null;
  return values.reduce<number>((total, value) => total + (value ?? 0), 0);
}

export function goalProgress(goal: Pick<Goal, "confirmed" | "current_amount" | "target_amount">) {
  if (!goal.confirmed || goal.target_amount <= 0) return null;
  return Math.min(100, Math.max(0, (goal.current_amount / goal.target_amount) * 100));
}

export function contributionPerOrder(
  total: number | null,
  costs: number | null,
  feePercentage: number | null,
  feeAmount: number | null,
) {
  if (total === null || costs === null) return null;
  const percentageFee = feePercentage === null ? null : total * (feePercentage / 100);
  if (feePercentage !== null && feeAmount !== null) return null;
  const fees = feeAmount ?? percentageFee ?? 0;
  return total - costs - fees;
}

export function templateContent(template: CatalogTemplate) {
  return (
    template.content && typeof template.content === "object" && !Array.isArray(template.content)
      ? template.content
      : {}
  ) as Record<string, unknown>;
}

export function stringList(value: unknown) {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

export function productImageKey(product: Product | CatalogTemplate) {
  if ("content" in product) {
    const key = templateContent(product)["image_key"];
    return typeof key === "string" ? key : "hero";
  }
  const content = product.kit_contents;
  return product.collection === "PETS"
    ? product.kind === "kit" || (Array.isArray(content) && content.length > 0)
      ? "kit_pet"
      : "hero"
    : "escolar";
}

export function toLocalDateInput(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
