import { z } from "zod";
import { packageSchema, normalizeShippingQuotes, type ShippingResult } from "./shipping";
import { cartTotal, type CartItem } from "./format";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/udc_superfrete";

async function requestQuotes(body: unknown, email: string) {
  const key = process.env["LOVABLE_API_KEY"];
  const connectionKey = process.env["UDC_SUPERFRETE_API_KEY"];
  if (!key || !connectionKey) throw new Error("A conexão SuperFrete está indisponível. Entre em contato com a loja.");
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(`${GATEWAY_URL}/api/v0/calculator`, {
        method: "POST", redirect: "manual", signal: AbortSignal.timeout(12000),
        headers: { Authorization: `Bearer ${key}`, "X-Connection-Api-Key": connectionKey,
          "Content-Type": "application/json", "User-Agent": `StyleMultimarcas/1.0 (${email})` },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        // Do not log provider responses: they may contain account or credential data.
        if ((response.status === 429 || response.status >= 500) && attempt < 2) {
          await new Promise((resolve) => setTimeout(resolve, 500 * 2 ** attempt));
          continue;
        }
        throw new Error(`SuperFrete indisponível (HTTP ${response.status}). Tente calcular novamente ou fale com a loja.`);
      }
      return await response.json() as unknown;
    } catch (error) {
      if (error instanceof Error && error.message.startsWith("SuperFrete")) throw error;
      if (attempt === 2) throw new Error("Não foi possível consultar a SuperFrete. Tente novamente.");
      await new Promise((resolve) => setTimeout(resolve, 500 * 2 ** attempt));
    }
  }
  throw new Error("Não foi possível consultar a SuperFrete.");
}

export async function quoteShipping(cep: string, items: CartItem[]): Promise<ShippingResult> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: settings, error } = await supabaseAdmin.from("settings").select("shipping_enabled,shipping_origin_cep,shipping_contact_email,shipping_weight_kg,shipping_height_cm,shipping_width_cm,shipping_length_cm").eq("id", 1).single();
  if (error || !settings) throw new Error("Não foi possível carregar as opções de envio.");
  if (!settings.shipping_enabled) return { enabled: false, options: [], error: null };
  try {
    if (!/^\d{8}$/.test(settings.shipping_origin_cep ?? "") || !z.email().safeParse(settings.shipping_contact_email).success) {
      throw new Error("A loja está finalizando a configuração dos envios. Entre em contato pelo WhatsApp.");
    }
    const { data: products, error: productError } = await supabaseAdmin.from("products").select("id,shipping_weight_kg,shipping_height_cm,shipping_width_cm,shipping_length_cm").in("id", items.map((i) => i.productId));
    if (productError || !products) throw new Error("Não foi possível carregar as embalagens.");
    const parcels = items.map((item) => {
      const p = products.find((product) => product.id === item.productId);
      const box = packageSchema.safeParse({
        weight: p?.shipping_weight_kg ?? settings.shipping_weight_kg,
        height: p?.shipping_height_cm ?? settings.shipping_height_cm,
        width: p?.shipping_width_cm ?? settings.shipping_width_cm,
        length: p?.shipping_length_cm ?? settings.shipping_length_cm,
      });
      if (!box.success) throw new Error("A embalagem de um produto precisa ser configurada pela loja. Fale pelo WhatsApp.");
      return { ...box.data, quantity: item.qty };
    });
    const raw = await requestQuotes({ from: { postal_code: settings.shipping_origin_cep }, to: { postal_code: cep },
      services: "1,2,17,3,31,33", products: parcels,
      options: { own_hand: false, receipt: false, insurance_value: cartTotal(items) / 100, use_insurance_value: true } }, settings.shipping_contact_email ?? "");
    const options = normalizeShippingQuotes(raw, cartTotal(items));
    return { enabled: true, options, error: options.length ? null : "Nenhuma opção de envio disponível para este CEP e carrinho. Fale com a loja." };
  } catch (error) {
    return { enabled: true, options: [], error: error instanceof Error ? error.message : "Não foi possível calcular o frete." };
  }
}