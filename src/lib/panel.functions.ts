import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { PanelData } from "./business";

const idSchema = z.object({ id: z.string().uuid() });

async function requireOwner(context: { supabase: any; userId: string }) {
  const { error: claimError } = await context.supabase.rpc("claim_owner_access");
  if (claimError) throw new Error("Não foi possível validar seu acesso.");
  const { data: owner, error } = await context.supabase.rpc("is_owner");
  if (error || owner !== true) throw new Error("OWNER_ONLY");
  return context;
}

function unwrap<T>(result: { data: T; error: { message: string } | null }) {
  if (result.error) throw new Error("Não foi possível concluir a operação. Tente novamente.");
  return result.data;
}

const money = z.number().finite().min(0).max(999999999).nullable().optional();
const text = z.string().trim().max(2000).nullable().optional();

const financialInput = z.object({
  id: z.string().uuid().optional(),
  description: z.string().trim().min(1).max(160),
  entryDate: z.string().date(),
  entryType: z.enum(["income", "expense"]),
  category: z.string().trim().min(1).max(80),
  amount: z.number().finite().positive().max(999999999),
  channel: z.string().trim().max(100).nullable().optional(),
  notes: text,
});

export const productInput = z.object({
  id: z.string().uuid().optional(),
  templateId: z.string().max(120).nullable().optional(),
  name: z.string().trim().min(1).max(160),
  description: z.string().trim().max(3000),
  collection: z.enum(["PETS", "VOLTA ÀS AULAS"]),
  category: z.string().trim().max(120),
  kind: z.enum(["product", "kit"]),
  status: z.enum(["idea", "prototype", "approved", "published", "archived"]),
  productType: z.literal("printed_3d"),
  imageUrl: z.string().trim().max(1000).nullable().optional(),
  material: text,
  color: text,
  filamentGrams: money,
  printMinutes: z.number().int().min(0).max(100000).nullable().optional(),
  pieceCount: z.number().int().min(0).max(10000).nullable().optional(),
  manualMinutes: z.number().int().min(0).max(100000).nullable().optional(),
  componentNotes: text,
  materialCost: money,
  finishingCost: money,
  packagingCost: money,
  otherCost: money,
  measuredCost: money,
  salePrice: money,
  individualPrice: money,
  variations: z.array(z.string().trim().min(1).max(100)).max(30),
  personalizationFields: z.array(z.string().trim().min(1).max(100)).max(30),
  dimensions: text,
  productionTime: text,
  usageLimits: text,
  safetyNotes: text,
  pendingTests: text,
  kitContents: z.array(z.string().trim().min(1).max(160)).max(50),
});

const inventoryInput = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(160),
  category: z.enum(["filament", "component", "packaging", "finished", "prototype"]),
  materialType: text,
  color: text,
  manufacturer: text,
  unit: z.enum(["g", "un"]),
  quantityPurchased: z.number().finite().min(0).max(999999999),
  quantityRemaining: z.number().finite().min(0).max(999999999),
  minimumQuantity: money,
  totalCost: money,
  notes: text,
});

const movementInput = z.object({
  itemId: z.string().uuid(),
  movementType: z.enum(["entry", "consumption", "adjustment", "loss"]),
  quantity: z.number().finite().min(-999999999).max(999999999).refine((value) => value !== 0, "Informe uma quantidade diferente de zero."),
  reason: z.string().trim().min(1).max(300),
});

const clientInput = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(160),
  contact: text,
  origin: text,
  notes: text,
});

const orderInput = z.object({
  orderNumber: z.string().trim().min(1).max(80),
  orderDate: z.string().date(),
  channel: z.string().trim().min(1).max(100),
  clientId: z.string().uuid().nullable().optional(),
  productId: z.string().uuid().nullable().optional(),
  itemName: z.string().trim().min(1).max(160),
  quantity: z.number().int().min(1).max(10000),
  unitPrice: money,
  totalAmount: money,
  status: z.enum(["awaiting_proof", "awaiting_approval", "approved", "printing", "finishing", "shipped", "completed", "cancelled"]),
  marketplaceFeePercentage: z.number().finite().min(0).max(100).nullable().optional(),
  marketplaceFeeAmount: money,
  firstName: z.string().trim().max(80),
  proofStatus: z.enum(["pending", "sent", "approved", "revision"]),
  freeRevisionUsed: z.boolean(),
  photoConsent: z.boolean(),
  photoRetentionUntil: z.string().date().nullable().optional(),
  notes: text,
});

const goalInput = z.object({
  id: z.string().uuid().optional(),
  description: z.string().trim().min(1).max(240),
  targetAmount: z.number().finite().positive().max(999999999),
  currentAmount: z.number().finite().min(0).max(999999999),
  startDate: z.string().date(),
  targetDate: z.string().date(),
  goalType: z.enum(["cash_saved", "revenue", "profit"]),
  currency: z.literal("BRL"),
  status: z.enum(["draft", "active", "archived"]),
  confirmed: z.boolean(),
});

const settingsInput = z.object({
  openingBalance: z.number().finite().min(-999999999).max(999999999),
  displayName: z.string().trim().min(1).max(120),
  avatarUrl: z.string().trim().max(1000).nullable().optional(),
  preferences: z.record(z.string(), z.string()).default({}),
});

const storefrontInput = z.object({
  brandName: z.string().trim().min(1).max(120),
  storeStatus: z.enum(["draft", "published"]),
  tagline: z.string().trim().min(1).max(240),
  introText: z.string().trim().min(1).max(1500),
  productionTimeText: z.string().trim().min(1).max(240),
  shippingText: z.string().trim().min(1).max(240),
  careText: z.string().trim().min(1).max(2500),
  exchangePolicyText: z.string().trim().min(1).max(4000),
  privacyPolicyText: z.string().trim().min(1).max(4000),
});

export const getPanelData = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<PanelData> => {
    const { supabase } = await requireOwner(context);
    const results = await Promise.all([
      supabase.from("profiles").select("*").eq("id", context.userId).maybeSingle(),
      supabase.from("app_settings").select("*").eq("user_id", context.userId).maybeSingle(),
      supabase.from("storefront_content").select("*").eq("user_id", context.userId).maybeSingle(),
      supabase.from("catalog_templates").select("*").order("collection").order("name"),
      supabase.from("products").select("*").order("updated_at", { ascending: false }),
      supabase.from("financial_entries").select("*").order("entry_date", { ascending: false }),
      supabase.from("inventory_items").select("*").order("name"),
      supabase.from("inventory_movements").select("*").order("created_at", { ascending: false }).limit(100),
      supabase.from("clients").select("*").order("name"),
      supabase.from("orders").select("*").order("order_date", { ascending: false }),
      supabase.from("order_items").select("*").order("created_at", { ascending: false }),
      supabase.from("goals").select("*").order("created_at", { ascending: false }),
      supabase.from("order_requests").select("*").order("created_at", { ascending: false }),
    ]);
    results.forEach((result) => { if (result.error) throw new Error("Não foi possível carregar os dados do painel."); });
    return {
      profile: results[0].data, settings: results[1].data, storefront: results[2].data,
      templates: results[3].data ?? [], products: results[4].data ?? [], finances: results[5].data ?? [],
      inventory: results[6].data ?? [], movements: results[7].data ?? [], clients: results[8].data ?? [],
      orders: results[9].data ?? [], orderItems: results[10].data ?? [], goals: results[11].data ?? [], requests: results[12].data ?? [],
    } as PanelData;
  });

export const saveFinancialEntry = createServerFn({ method: "POST" }).inputValidator((data) => financialInput.parse(data)).middleware([requireSupabaseAuth]).handler(async ({ data, context }) => {
  const { supabase } = await requireOwner(context);
  const row = { user_id: context.userId, description: data.description, entry_date: data.entryDate, entry_type: data.entryType, category: data.category, amount: data.amount, channel: data.channel ?? null, notes: data.notes ?? null };
  return unwrap(data.id ? await supabase.from("financial_entries").update(row).eq("id", data.id).select().single() : await supabase.from("financial_entries").insert(row).select().single());
});

export const deleteFinancialEntry = createServerFn({ method: "POST" }).inputValidator((data) => idSchema.parse(data)).middleware([requireSupabaseAuth]).handler(async ({ data, context }) => {
  const { supabase } = await requireOwner(context);
  unwrap(await supabase.from("financial_entries").delete().eq("id", data.id).select("id"));
  return { ok: true };
});

export const saveProduct = createServerFn({ method: "POST" }).inputValidator((data) => productInput.parse(data)).middleware([requireSupabaseAuth]).handler(async ({ data, context }) => {
  const { supabase } = await requireOwner(context);
  const row = { user_id: context.userId, template_id: data.templateId ?? null, name: data.name, description: data.description, collection: data.collection, category: data.category, kind: data.kind, status: data.status, product_type: data.productType, image_url: data.imageUrl ?? null, material: data.material ?? null, color: data.color ?? null, filament_grams: data.filamentGrams ?? null, print_minutes: data.printMinutes ?? null, piece_count: data.pieceCount ?? null, manual_minutes: data.manualMinutes ?? null, component_notes: data.componentNotes ?? null, material_cost: data.materialCost ?? null, finishing_cost: data.finishingCost ?? null, packaging_cost: data.packagingCost ?? null, other_cost: data.otherCost ?? null, measured_cost: data.measuredCost ?? null, sale_price: data.salePrice ?? null, individual_price: data.individualPrice ?? null, variations: data.variations, personalization_fields: data.personalizationFields, dimensions: data.dimensions ?? null, production_time: data.productionTime ?? null, usage_limits: data.usageLimits ?? null, safety_notes: data.safetyNotes ?? null, pending_tests: data.pendingTests ?? null, kit_contents: data.kitContents };
  return unwrap(data.id ? await supabase.from("products").update(row).eq("id", data.id).select().single() : await supabase.from("products").insert(row).select().single());
});

export const archiveProduct = createServerFn({ method: "POST" }).inputValidator((data) => idSchema.parse(data)).middleware([requireSupabaseAuth]).handler(async ({ data, context }) => {
  const { supabase } = await requireOwner(context);
  return unwrap(await supabase.from("products").update({ status: "archived" }).eq("id", data.id).select().single());
});

export const saveInventoryItem = createServerFn({ method: "POST" }).inputValidator((data) => inventoryInput.parse(data)).middleware([requireSupabaseAuth]).handler(async ({ data, context }) => {
  const { supabase } = await requireOwner(context);
  const row = { user_id: context.userId, name: data.name, category: data.category, material_type: data.materialType ?? null, color: data.color ?? null, manufacturer: data.manufacturer ?? null, unit: data.unit, quantity_purchased: data.quantityPurchased, quantity_remaining: data.quantityRemaining, minimum_quantity: data.minimumQuantity ?? null, total_cost: data.totalCost ?? null, notes: data.notes ?? null };
  return unwrap(data.id ? await supabase.from("inventory_items").update({ name: row.name, category: row.category, material_type: row.material_type, color: row.color, manufacturer: row.manufacturer, unit: row.unit, minimum_quantity: row.minimum_quantity, total_cost: row.total_cost, notes: row.notes }).eq("id", data.id).select().single() : await supabase.from("inventory_items").insert(row).select().single());
});

export const addInventoryMovement = createServerFn({ method: "POST" }).inputValidator((data) => movementInput.parse(data)).middleware([requireSupabaseAuth]).handler(async ({ data, context }) => {
  const { supabase } = await requireOwner(context);
  return unwrap(await supabase.from("inventory_movements").insert({ user_id: context.userId, item_id: data.itemId, movement_type: data.movementType, quantity: data.quantity, reason: data.reason }).select().single());
});

export const saveClient = createServerFn({ method: "POST" }).inputValidator((data) => clientInput.parse(data)).middleware([requireSupabaseAuth]).handler(async ({ data, context }) => {
  const { supabase } = await requireOwner(context);
  const row = { user_id: context.userId, name: data.name, contact: data.contact ?? null, origin: data.origin ?? null, notes: data.notes ?? null };
  return unwrap(data.id ? await supabase.from("clients").update(row).eq("id", data.id).select().single() : await supabase.from("clients").insert(row).select().single());
});

export const saveOrder = createServerFn({ method: "POST" }).inputValidator((data) => orderInput.parse(data)).middleware([requireSupabaseAuth]).handler(async ({ data, context }) => {
  const { supabase } = await requireOwner(context);
  const order = unwrap(await supabase.from("orders").insert({ user_id: context.userId, order_number: data.orderNumber, order_date: data.orderDate, channel: data.channel, client_id: data.clientId ?? null, status: data.status, total_amount: data.totalAmount ?? null, marketplace_fee_percentage: data.marketplaceFeePercentage ?? null, marketplace_fee_amount: data.marketplaceFeeAmount ?? null, personalization: { first_name: data.firstName }, proof_status: data.proofStatus, free_revision_used: data.freeRevisionUsed, photo_consent: data.photoConsent, photo_retention_until: data.photoRetentionUntil ?? null, notes: data.notes ?? null }).select().single());
  unwrap(await supabase.from("order_items").insert({ user_id: context.userId, order_id: order.id, product_id: data.productId ?? null, item_name: data.itemName, quantity: data.quantity, unit_price: data.unitPrice ?? null, personalization: { first_name: data.firstName } }).select().single());
  return order;
});

export const saveGoal = createServerFn({ method: "POST" }).inputValidator((data) => goalInput.parse(data)).middleware([requireSupabaseAuth]).handler(async ({ data, context }) => {
  const { supabase } = await requireOwner(context);
  const row = { user_id: context.userId, description: data.description, target_amount: data.targetAmount, current_amount: data.currentAmount, start_date: data.startDate, target_date: data.targetDate, goal_type: data.goalType, currency: data.currency, status: data.status, confirmed: data.confirmed };
  return unwrap(data.id ? await supabase.from("goals").update(row).eq("id", data.id).select().single() : await supabase.from("goals").insert(row).select().single());
});

export const saveSettings = createServerFn({ method: "POST" }).inputValidator((data) => settingsInput.parse(data)).middleware([requireSupabaseAuth]).handler(async ({ data, context }) => {
  const { supabase } = await requireOwner(context);
  unwrap(await supabase.from("app_settings").update({ opening_balance: data.openingBalance }).eq("user_id", context.userId).select().single());
  return unwrap(await supabase.from("profiles").update({ display_name: data.displayName, avatar_url: data.avatarUrl ?? null, preferences: data.preferences }).eq("id", context.userId).select().single());
});

export const saveStorefront = createServerFn({ method: "POST" }).inputValidator((data) => storefrontInput.parse(data)).middleware([requireSupabaseAuth]).handler(async ({ data, context }) => {
  const { supabase } = await requireOwner(context);
  return unwrap(await supabase.from("storefront_content").update({ brand_name: data.brandName, store_status: data.storeStatus, tagline: data.tagline, intro_text: data.introText, production_time_text: data.productionTimeText, shipping_text: data.shippingText, care_text: data.careText, exchange_policy_text: data.exchangePolicyText, privacy_policy_text: data.privacyPolicyText }).eq("user_id", context.userId).select().single());
});

export const updateRequestStatus = createServerFn({ method: "POST" }).inputValidator((data) => z.object({ id: z.string().uuid(), status: z.enum(["new", "in_review", "converted", "archived"]) }).parse(data)).middleware([requireSupabaseAuth]).handler(async ({ data, context }) => {
  const { supabase } = await requireOwner(context);
  return unwrap(await supabase.from("order_requests").update({ status: data.status }).eq("id", data.id).select().single());
});

export const updateOrderStatus = createServerFn({ method: "POST" }).inputValidator((data) => z.object({ id: z.string().uuid(), status: z.enum(["awaiting_proof", "awaiting_approval", "approved", "printing", "finishing", "shipped", "completed", "cancelled"]), proofStatus: z.enum(["pending", "sent", "approved", "revision"]) }).parse(data)).middleware([requireSupabaseAuth]).handler(async ({ data, context }) => {
  const { supabase } = await requireOwner(context);
  return unwrap(await supabase.from("orders").update({ status: data.status, proof_status: data.proofStatus }).eq("id", data.id).select().single());
});

export const getRequestPhotoUrl = createServerFn({ method: "GET" }).inputValidator((data) => idSchema.parse(data)).middleware([requireSupabaseAuth]).handler(async ({ data, context }) => {
  const { supabase } = await requireOwner(context);
  const request = unwrap(await supabase.from("order_requests").select("photo_path").eq("id", data.id).single());
  if (!request.photo_path) throw new Error("Esta solicitação não tem foto.");
  const { data: signed, error } = await supabase.storage.from("pet-photos").createSignedUrl(request.photo_path, 60);
  if (error) throw new Error("Não foi possível abrir a foto.");
  return { url: signed.signedUrl };
});
