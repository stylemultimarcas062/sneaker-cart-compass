import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { priceItems } from "./store.server";
import { cartTotal } from "./format";
import { paymentMethodSchema } from "./checkout";
import { selectShipping, totalWithShipping } from "./shipping";

export const getProducts = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await supabaseAdmin.from("products").select("*").eq("active", true).order("sort");
  if (error) throw new Error("Falha ao carregar produtos");
  return data;
});

export const getProduct = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ slug: z.string().max(200) }).parse(d))
  .handler(async ({ data }) => {
    const { data: p } = await supabaseAdmin.from("products").select("*").eq("slug", data.slug).eq("active", true).maybeSingle();
    return p;
  });

export const getSettings = createServerFn({ method: "GET" }).handler(async () => {
  const { data } = await supabaseAdmin.from("settings").select("store_name,whatsapp,whatsapp_secondary,announcement,meta_pixel_id,google_tag_id,tiktok_pixel_id,theme_primary,theme_accent,bump_enabled,bump_product_id,bump_title,bump_text").eq("id", 1).single();
  return data;
});

export const subscribeNewsletter = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ email: z.string().trim().email().max(254) }).parse(input))
  .handler(async ({ data }) => {
    const email = data.email.toLowerCase();
    const { error } = await supabaseAdmin.from("newsletter_subscribers").upsert({ email }, { onConflict: "email", ignoreDuplicates: true });
    if (error) throw new Error("Não foi possível cadastrar o e-mail");
    return { ok: true };
  });

const itemsSchema = z.array(z.object({ productId: z.string().uuid(), size: z.string().max(10), qty: z.number().int().min(1).max(20) })).max(50);

export const syncCart = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({
      sessionId: z.string().min(10).max(64),
      items: itemsSchema,
      customer_name: z.string().max(120).optional(),
      email: z.string().max(200).optional(),
      phone: z.string().max(40).optional(),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const items = await priceItems(data.items);
    const row: Record<string, unknown> = { session_id: data.sessionId, items, total_cents: cartTotal(items), updated_at: new Date().toISOString() };
    if (data.customer_name) row["customer_name"] = data.customer_name;
    if (data.email) row["email"] = data.email;
    if (data.phone) row["phone"] = data.phone;
    const { data: existing } = await supabaseAdmin.from("carts").select("status").eq("session_id", data.sessionId).maybeSingle();
    if (existing?.status === "converted") return { ok: true };
    await supabaseAdmin.from("carts").upsert(row as never, { onConflict: "session_id" });
    return { ok: true };
  });

export const placeOrder = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({
      sessionId: z.string().min(10).max(64),
      items: itemsSchema.min(1),
      customer_name: z.string().trim().min(2).max(120),
      email: z.string().trim().email().max(200),
      phone: z.string().trim().min(8).max(40),
      cep: z.string().trim().min(8).max(10),
      address: z.string().trim().min(5).max(300),
      city: z.string().trim().min(2).max(100),
      state: z.string().trim().min(2).max(2),
      payment_method: paymentMethodSchema,
      shipping_service_id: z.number().int().positive().optional(),
      shipping_expected_cents: z.number().int().nonnegative().optional(),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const items = await priceItems(data.items);
    if (!items.length || items.length !== data.items.length) throw new Error("Um produto não está mais disponível.");
    const { quoteShipping } = await import("./shipping.server");
    const shipping = selectShipping(await quoteShipping(data.cep.replace(/\D/g, ""), items), data.shipping_service_id, data.shipping_expected_cents);
    const { sessionId, items: _i, shipping_service_id: _service, shipping_expected_cents: _expected, ...customer } = data;
    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .insert({ ...customer, session_id: sessionId, items,
        shipping_service_id: shipping?.id ?? null,
        shipping_service_name: shipping ? `${shipping.company} • ${shipping.name}` : null,
        shipping_delivery_days: shipping?.days_max ?? null,
        shipping_cents: shipping?.price_cents ?? 0, shipping_cost_cents: shipping?.cost_cents ?? 0,
        total_cents: totalWithShipping(cartTotal(items), data.payment_method, shipping?.price_cents ?? 0) })
      .select("id,number,total_cents")
      .single();
    if (error) throw new Error("Não foi possível criar o pedido");
    await supabaseAdmin.from("carts").update({ status: "converted", updated_at: new Date().toISOString() }).eq("session_id", sessionId);
    return order;
  });
