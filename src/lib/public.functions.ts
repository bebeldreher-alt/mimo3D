import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { loadPublicStorefront } from "./public.server";

const requestInput = z.object({
  productId: z.string().uuid().nullable().optional(),
  customerName: z.string().trim().min(1).max(120),
  contact: z.string().trim().min(3).max(160),
  collection: z.enum(["PETS", "VOLTA ÀS AULAS"]),
  productName: z.string().trim().min(1).max(160),
  personalizationLevel: z.enum(["name", "name_silhouette", "portrait"]),
  firstName: z.string().trim().min(1).max(60),
  colorChoice: z.string().trim().max(80).nullable().optional(),
  photoPath: z.string().trim().max(500).regex(/^uploads\/[a-zA-Z0-9._-]+$/).nullable().optional(),
  photoConsent: z.boolean(),
  notes: z.string().trim().max(1200).nullable().optional(),
  trap: z.string().max(0).optional(),
}).refine((data) => !data.photoPath || data.photoConsent, { message: "O consentimento é necessário para enviar uma foto." });

export const getPublicStorefront = createServerFn({ method: "GET" }).handler(async () => loadPublicStorefront());

export const getPublicProduct = createServerFn({ method: "GET" }).inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data)).handler(async ({ data }) => {
  const store = await loadPublicStorefront();
  return { ...store, product: store.products.find((product) => product.id === data.id) ?? null };
});

export const submitOrderRequest = createServerFn({ method: "POST" }).inputValidator((data) => requestInput.parse(data)).handler(async ({ data }) => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const id = crypto.randomUUID();
  const { error } = await supabaseAdmin.from("order_requests").insert({
    id,
    product_id: data.productId ?? null,
    customer_name: data.customerName,
    contact: data.contact,
    collection: data.collection,
    product_name: data.productName,
    personalization_level: data.personalizationLevel,
    first_name: data.firstName,
    color_choice: data.colorChoice ?? null,
    photo_path: data.photoPath ?? null,
    photo_consent: data.photoConsent,
    notes: data.notes ?? null,
  });
  if (error) return { ok: false as const, message: "Não foi possível enviar agora. Seus dados continuam no formulário; tente novamente." };
  if (!data.trap) {
    const { notifyOwner } = await import("@lovable.dev/email-js");
    const result = await notifyOwner(
      { subject: "Nova solicitação de personalização", text: `Nova solicitação de ${data.customerName}.\nProduto: ${data.productName}\nNome para personalização: ${data.firstName}\nContato: ${data.contact}\nCódigo da solicitação: ${id}`, replyTo: data.contact.includes("@") ? data.contact : undefined },
      { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `order-request-${id}` },
    );
    console.log("owner notification", JSON.stringify(result));
  }
  return { ok: true as const, id };
});
