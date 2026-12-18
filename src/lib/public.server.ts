import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

function publicFetch(key: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(input instanceof Request ? input.headers : undefined);
    if (init?.headers) new Headers(init.headers).forEach((value, name) => headers.set(name, value));
    if (headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
    headers.set("apikey", key);
    return fetch(input, { ...init, headers });
  };
}

export function createPublicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Configuração pública indisponível.");
  return createClient<Database>(url, key, { global: { fetch: publicFetch(key) }, auth: { persistSession: false, autoRefreshToken: false } });
}

export async function loadPublicStorefront() {
  const client = createPublicClient();
  const [{ data: content, error: contentError }, { data: products, error: productsError }] = await Promise.all([
    client.from("storefront_content").select("brand_name,store_status,tagline,intro_text,production_time_text,shipping_text,care_text,exchange_policy_text,privacy_policy_text").eq("store_status", "published").limit(1).maybeSingle(),
    client.from("public_products").select("*"),
  ]);
  if (contentError || productsError) throw new Error("A vitrine não pôde ser carregada.");
  return { content, products: content ? products ?? [] : [] };
}
