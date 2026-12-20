export type MarketplaceEntry = {
  id: string;
  channel: "Mercado Livre" | "Shopee" | "TikTok Shop";
  order_date: string;
  order_number: string;
  gross_revenue: number;
  fee_percentage: number | null;
  fixed_fee: number | null;
  shipping: number;
  production_cost: number;
  plan: "Clássico" | "Premium" | null;
  test?: boolean;
};

const KEY = "mimo3d-marketplace-entries-v1";

export function readMarketplaceEntries(): MarketplaceEntry[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as MarketplaceEntry[];
  } catch {
    return [];
  }
}

export function saveMarketplaceEntry(entry: Omit<MarketplaceEntry, "id">) {
  const saved = { ...entry, id: crypto.randomUUID() };
  const entries = [saved, ...readMarketplaceEntries()];
  localStorage.setItem(KEY, JSON.stringify(entries));
  return saved;
}

export function clearMarketplaceTestData() {
  const entries = readMarketplaceEntries().filter((entry) => !entry.test);
  localStorage.setItem(KEY, JSON.stringify(entries));
}
