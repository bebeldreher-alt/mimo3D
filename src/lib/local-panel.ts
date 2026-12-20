import type { AssetPlan, PanelData } from "./business";
import { initialKits } from "./initial-kits";
import { initialProducts } from "./initial-products";

const STORAGE_KEY = "mimo3d-panel-local-v1";
const CHANGE_EVENT = "mimo3d-panel-change";

function id(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`;
}

function seed(): PanelData {
  const now = new Date().toISOString();
  return {
    profile: {
      id: "local-isabella",
      display_name: "Isabella",
      avatar_url: null,
      preferences: {},
      created_at: now,
      updated_at: now,
    } as PanelData["profile"],
    settings: {
      id: "local-settings",
      user_id: "local-isabella",
      opening_balance: 0,
      created_at: now,
      updated_at: now,
    } as unknown as PanelData["settings"],
    storefront: {
      id: "local-storefront",
      user_id: "local-isabella",
      brand_name: "mimo3D",
      store_status: "draft",
      tagline: "",
      intro_text: "",
      production_time_text: "",
      shipping_text: "",
      care_text: "",
      exchange_policy_text: "",
      privacy_policy_text: "",
      created_at: now,
      updated_at: now,
    } as PanelData["storefront"],
    templates: [],
    products: [
      ...initialKits.map((kit, index) => ({
        id: `draft-kit-${index + 1}`,
        user_id: "local-isabella",
        template_id: null,
        name: kit.name,
        description: kit.description,
        collection: kit.collection,
        category: "Kit",
        kind: "kit",
        status: "idea",
        product_type: "printed_3d",
        image_url: kit.imageUrl,
        material: null,
        color: null,
        filament_grams: null,
        print_minutes: null,
        piece_count: null,
        manual_minutes: null,
        component_notes: kit.components.join("; "),
        material_cost: (kit.costEstimate.min + kit.costEstimate.max) / 2,
        finishing_cost: null,
        packaging_cost: null,
        other_cost: null,
        measured_cost: null,
        sale_price: kit.price,
        individual_price: null,
        variations: [],
        personalization_fields: kit.collection === "VOLTA ÀS AULAS" ? ["Primeiro nome"] : [],
        dimensions: null,
        production_time: null,
        usage_limits: null,
        safety_notes: "pending" in kit ? kit.pending : null,
        pending_tests: "pending" in kit ? kit.pending : null,
        estimated_cost_min: kit.costEstimate.min,
        estimated_cost_max: kit.costEstimate.max,
        cost_estimate: true,
        packaging_notes: "Embalagem para presente incluída.",
        shipping_notes: "Frete cobrado à parte.",
        kit_contents: [...kit.components],
        created_at: now,
        updated_at: now,
      })),
      ...initialProducts.map((product, index) => ({
        id: `draft-product-${index + 1}`,
        user_id: "local-isabella",
        template_id: null,
        name: product.name,
        description: product.description,
        collection: product.collection,
        category: "Produto avulso",
        kind: "product",
        status: "idea",
        product_type: "printed_3d",
        image_url: product.imageUrl,
        material: null,
        color: null,
        filament_grams: null,
        print_minutes: null,
        piece_count: null,
        manual_minutes: null,
        component_notes: product.components.join("; "),
        material_cost: (product.costEstimate.min + product.costEstimate.max) / 2,
        finishing_cost: null,
        packaging_cost: null,
        other_cost: null,
        measured_cost: null,
        sale_price: product.price,
        individual_price: null,
        variations: [],
        personalization_fields:
          product.collection === "PETS"
            ? ["Nome do pet", "Cores", "Acessórios/ferragens"]
            : product.id === "lapis-identificados"
              ? ["Tamanho do kit", "Nome ou lista de nomes", "Cores"]
              : product.id === "chaveiros-identificadores"
                ? ["Modelo A, B ou C", "Nome", "Cores"]
                : ["Primeiro nome", "Cores"],
        dimensions: null,
        production_time: null,
        usage_limits: null,
        safety_notes: null,
        pending_tests: "pending" in product ? product.pending : null,
        estimated_cost_min: product.costEstimate.min,
        estimated_cost_max: product.costEstimate.max,
        cost_estimate: true,
        packaging_notes: "Conferir embalagem específica do item.",
        shipping_notes: "Frete cobrado à parte.",
        kit_contents: [],
        created_at: now,
        updated_at: now,
      })),
    ] as unknown as PanelData["products"],
    finances: [],
    inventory: [],
    movements: [],
    clients: [],
    orders: [],
    orderItems: [],
    goals: [],
    requests: [],
    assetPlans: [
      {
        id: "printer-plan",
        name: "Impressora 3D",
        kind: "printer",
        total_amount: 0,
        payments: [],
        created_at: now,
        updated_at: now,
      },
    ],
  };
}

function normalize(data: PanelData): PanelData {
  const fallback = seed();
  return {
    ...fallback,
    ...data,
    products: Array.isArray(data["products"]) ? data["products"] : fallback.products,
    assetPlans: Array.isArray(data["assetPlans"])
      ? data["assetPlans"]
      : (fallback.assetPlans ?? []),
  };
}

export function readPanelData(): PanelData {
  if (typeof window === "undefined") return seed();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? normalize(JSON.parse(raw) as PanelData) : seed();
  } catch {
    return seed();
  }
}

export function writePanelData(data: PanelData) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribePanelData(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(CHANGE_EVENT, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(CHANGE_EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}

export function updatePanelData(update: (data: PanelData) => PanelData) {
  writePanelData(update(readPanelData()));
}

export function resetLocalPanel() {
  writePanelData(seed());
}

export const localPanelActions = {
  async saveFinancialEntry({ data }: { data: Record<string, unknown> }) {
    updatePanelData((current) => {
      const row = {
        id: (data["id"] as string) || id("finance"),
        user_id: "local-isabella",
        description: data["description"] as string,
        entry_date: data["entryDate"] as string,
        entry_type: data["entryType"] as string,
        category: data["category"] as string,
        amount: data["amount"] as number,
        channel: (data["channel"] as string) ?? null,
        notes: (data["notes"] as string) ?? null,
        recurrence: (data["recurrence"] as "none" | "monthly") ?? "none",
        source_key: (data["sourceKey"] as string) || null,
        created_at: new Date().toISOString(),
      };
      const exists = current.finances.some((entry) => entry.id === row.id);
      return {
        ...current,
        finances: exists
          ? current.finances.map((entry) => (entry.id === row.id ? (row as never) : entry))
          : [row as never, ...current.finances],
      };
    });
  },
  async deleteFinancialEntry({ data }: { data: { id: string } }) {
    updatePanelData((current) => ({
      ...current,
      finances: current.finances.filter((entry) => entry.id !== data["id"]),
    }));
  },
  async saveProduct({ data }: { data: Record<string, unknown> }) {
    updatePanelData((current) => {
      const now = new Date().toISOString();
      const row = {
        id: (data["id"] as string) || id("product"),
        user_id: "local-isabella",
        template_id: (data["templateId"] as string) ?? null,
        name: data["name"],
        description: data["description"],
        collection: data["collection"],
        category: data["category"],
        kind: data["kind"],
        status: data["status"],
        product_type: "printed_3d",
        image_url: (data["imageUrl"] as string) || null,
        photo_urls: data["photoUrls"],
        material: (data["material"] as string) || null,
        color: (data["color"] as string) || null,
        filament_grams: data["filamentGrams"] ?? null,
        print_minutes: data["printMinutes"] ?? null,
        piece_count: data["pieceCount"] ?? null,
        manual_minutes: data["manualMinutes"] ?? null,
        component_notes: (data["componentNotes"] as string) || null,
        material_cost: data["materialCost"] ?? null,
        finishing_cost: data["finishingCost"] ?? null,
        packaging_cost: data["packagingCost"] ?? null,
        other_cost: data["otherCost"] ?? null,
        measured_cost: data["measuredCost"] ?? null,
        estimated_cost_min: data["estimatedCostMin"] ?? null,
        estimated_cost_max: data["estimatedCostMax"] ?? null,
        cost_estimate: data["costEstimate"] ?? true,
        packaging_notes: (data["packagingNotes"] as string) || null,
        shipping_notes: (data["shippingNotes"] as string) || null,
        sale_price: data["salePrice"] ?? null,
        individual_price: data["individualPrice"] ?? null,
        variations: data["variations"],
        personalization_fields: data["personalizationFields"],
        dimensions: (data["dimensions"] as string) || null,
        production_time: (data["productionTime"] as string) || null,
        usage_limits: (data["usageLimits"] as string) || null,
        safety_notes: (data["safetyNotes"] as string) || null,
        pending_tests: (data["pendingTests"] as string) || null,
        kit_contents: data["kitContents"],
        created_at: now,
        updated_at: now,
      };
      const exists = current.products.some((item) => item.id === row.id);
      return {
        ...current,
        products: exists
          ? current.products.map((item) => (item.id === row.id ? (row as never) : item))
          : [row as never, ...current.products],
      };
    });
  },
  async archiveProduct({ data }: { data: { id: string } }) {
    updatePanelData((current) => ({
      ...current,
      products: current.products.map((item) =>
        item.id === data["id"] ? { ...item, status: "archived" } : item,
      ),
    }));
  },
  async saveInventoryItem({ data }: { data: Record<string, unknown> }) {
    updatePanelData((current) => {
      const row = {
        id: (data["id"] as string) || id("stock"),
        user_id: "local-isabella",
        name: data["name"],
        category: data["category"],
        material_type: data["materialType"] ?? null,
        color: data["color"] ?? null,
        manufacturer: data["manufacturer"] ?? null,
        unit: data["unit"],
        quantity_purchased: data["quantityPurchased"],
        quantity_remaining: data["quantityRemaining"],
        minimum_quantity: data["minimumQuantity"] ?? null,
        total_cost: data["totalCost"] ?? null,
        notes: data["notes"] ?? null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      const exists = current.inventory.some((item) => item.id === row.id);
      return {
        ...current,
        inventory: exists
          ? current.inventory.map((item) => (item.id === row.id ? (row as never) : item))
          : [row as never, ...current.inventory],
      };
    });
  },
  async addInventoryMovement({ data }: { data: Record<string, unknown> }) {
    updatePanelData((current) => {
      const item = current.inventory.find((candidate) => candidate.id === data["itemId"]);
      if (!item) return current;
      const quantity = data["quantity"] as number;
      const next =
        data["movementType"] === "entry" || data["movementType"] === "adjustment"
          ? item.quantity_remaining + quantity
          : item.quantity_remaining - quantity;
      if (next < 0) return current;
      const movement = {
        id: id("movement"),
        user_id: "local-isabella",
        item_id: data["itemId"],
        movement_type: data["movementType"],
        quantity,
        reason: data["reason"],
        created_at: new Date().toISOString(),
      };
      return {
        ...current,
        inventory: current.inventory.map((candidate) =>
          candidate.id === data["itemId"] ? { ...candidate, quantity_remaining: next } : candidate,
        ),
        movements: [movement as never, ...current.movements],
      };
    });
  },
  async saveOrder({ data }: { data: Record<string, unknown> }) {
    updatePanelData((current) => {
      const now = new Date().toISOString();
      const order = {
        id: id("order"),
        user_id: "local-isabella",
        order_number: data["orderNumber"],
        order_date: data["orderDate"],
        channel: data["channel"],
        client_id: data["clientId"] ?? null,
        status: data["status"],
        total_amount: data["totalAmount"] ?? null,
        marketplace_fee_percentage: data["marketplaceFeePercentage"] ?? null,
        marketplace_fee_amount: data["marketplaceFeeAmount"] ?? null,
        personalization: { first_name: data["firstName"] },
        proof_status: data["proofStatus"],
        free_revision_used: data["freeRevisionUsed"],
        photo_consent: data["photoConsent"],
        photo_retention_until: data["photoRetentionUntil"] ?? null,
        notes: data["notes"] ?? null,
        created_at: now,
        updated_at: now,
      };
      const item = {
        id: id("order-item"),
        user_id: "local-isabella",
        order_id: order.id,
        product_id: data["productId"] ?? null,
        item_name: data["itemName"],
        quantity: data["quantity"],
        unit_price: data["unitPrice"] ?? null,
        personalization: { first_name: data["firstName"] },
        created_at: now,
      };
      return {
        ...current,
        orders: [order as never, ...current.orders],
        orderItems: [item as never, ...current.orderItems],
      };
    });
  },
  async updateOrderStatus({ data }: { data: { id: string; status: string; proofStatus: string } }) {
    updatePanelData((current) => ({
      ...current,
      orders: current.orders.map((order) =>
        order.id === data["id"]
          ? { ...order, status: data["status"], proof_status: data["proofStatus"] }
          : order,
      ),
    }));
  },
  async updateRequestStatus({ data }: { data: { id: string; status: string } }) {
    updatePanelData((current) => ({
      ...current,
      requests: current.requests.map((request) =>
        request.id === data["id"] ? { ...request, status: data["status"] } : request,
      ),
    }));
  },
  async saveRequest({ data }: { data: Record<string, unknown> }) {
    updatePanelData((current) => {
      const now = new Date().toISOString();
      const request = {
        id: id("request"),
        collection: data["collection"] as string,
        color_choice: (data["colorChoice"] as string) || null,
        contact: data["contact"] as string,
        created_at: now,
        customer_name: data["customerName"] as string,
        first_name: data["firstName"] as string,
        notes: (data["notes"] as string) || null,
        personalization_level: data["personalizationLevel"] as string,
        photo_consent: data["photoConsent"] as boolean,
        photo_path: null,
        product_id: null,
        product_name: data["productName"] as string,
        status: "new",
      };
      return { ...current, requests: [request as never, ...current.requests] };
    });
  },
  async saveClient({ data }: { data: Record<string, unknown> }) {
    updatePanelData((current) => {
      const row = {
        id: (data["id"] as string) || id("client"),
        user_id: "local-isabella",
        name: data["name"],
        contact: data["contact"] ?? null,
        origin: data["origin"] ?? null,
        notes: data["notes"] ?? null,
        consent: data["consent"] ?? false,
        newsletter_consent: data["newsletterConsent"] ?? false,
        next_action: data["nextAction"] ?? null,
        status: data["status"] ?? "lead",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      const exists = current.clients.some((client) => client.id === row.id);
      return {
        ...current,
        clients: exists
          ? current.clients.map((client) => (client.id === row.id ? (row as never) : client))
          : [row as never, ...current.clients],
      };
    });
  },
  async saveGoal({ data }: { data: Record<string, unknown> }) {
    updatePanelData((current) => {
      const row = {
        id: (data["id"] as string) || id("goal"),
        user_id: "local-isabella",
        description: data["description"],
        target_amount: data["targetAmount"],
        current_amount: data["currentAmount"],
        start_date: data["startDate"],
        target_date: data["targetDate"],
        goal_type: data["goalType"],
        currency: data["currency"],
        status: data["status"],
        confirmed: data["confirmed"],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      const exists = current.goals.some((goal) => goal.id === row.id);
      return {
        ...current,
        goals: exists
          ? current.goals.map((goal) => (goal.id === row.id ? (row as never) : goal))
          : [row as never, ...current.goals],
      };
    });
  },
  async saveAssetPlan({ data }: { data: Record<string, unknown> }) {
    updatePanelData((current) => {
      const now = new Date().toISOString();
      const planId = (data["id"] as string) || id("asset-plan");
      const existing = (current.assetPlans ?? []).find((plan) => plan.id === planId);
      const row: AssetPlan = {
        id: planId,
        name: data["name"] as string,
        kind: data["kind"] as AssetPlan["kind"],
        total_amount: data["totalAmount"] as number,
        installment_count: data["installmentCount"] as number,
        installment_amount: data["installmentAmount"] as number,
        paid_installments: data["paidInstallments"] as number,
        payments: existing?.payments ?? [],
        created_at: existing?.created_at ?? now,
        updated_at: now,
      };
      const plans = current.assetPlans ?? [];
      return {
        ...current,
        assetPlans: existing
          ? plans.map((plan) => (plan.id === planId ? row : plan))
          : [row, ...plans],
      };
    });
  },
  async deleteAssetPlan({ data }: { data: { id: string } }) {
    updatePanelData((current) => ({
      ...current,
      assetPlans: (current.assetPlans ?? []).filter((plan) => plan.id !== data["id"]),
    }));
  },
  async addAssetPayment({ data }: { data: Record<string, unknown> }) {
    updatePanelData((current) => ({
      ...current,
      assetPlans: (current.assetPlans ?? []).map((plan) =>
        plan.id === data["planId"]
          ? {
              ...plan,
              payments: [
                ...plan.payments,
                {
                  id: id("asset-payment"),
                  payment_date: data["paymentDate"] as string,
                  amount: data["amount"] as number,
                  note: (data["note"] as string) || null,
                },
              ],
              paid_installments: (plan.paid_installments ?? plan.payments.length) + 1,
              updated_at: new Date().toISOString(),
            }
          : plan,
      ),
    }));
  },
  async deleteAssetPayment({ data }: { data: { planId: string; paymentId: string } }) {
    updatePanelData((current) => ({
      ...current,
      assetPlans: (current.assetPlans ?? []).map((plan) =>
        plan.id === data["planId"]
          ? {
              ...plan,
              payments: plan.payments.filter((payment) => payment.id !== data["paymentId"]),
              paid_installments: Math.max(0, (plan.paid_installments ?? plan.payments.length) - 1),
              updated_at: new Date().toISOString(),
            }
          : plan,
      ),
    }));
  },
  async saveSettings({ data }: { data: Record<string, unknown> }) {
    updatePanelData((current) => ({
      ...current,
      settings: { ...current.settings, opening_balance: data["openingBalance"] } as never,
      profile: {
        ...current.profile,
        display_name: data["displayName"],
        preferences: data["preferences"],
      } as never,
    }));
  },
  async saveStorefront({ data }: { data: Record<string, unknown> }) {
    updatePanelData((current) => ({
      ...current,
      storefront: {
        ...current.storefront,
        brand_name: data["brandName"],
        store_status: data["storeStatus"],
        tagline: data["tagline"],
        intro_text: data["introText"],
        production_time_text: data["productionTimeText"],
        shipping_text: data["shippingText"],
        care_text: data["careText"],
        exchange_policy_text: data["exchangePolicyText"],
        privacy_policy_text: data["privacyPolicyText"],
      } as never,
    }));
  },
};
