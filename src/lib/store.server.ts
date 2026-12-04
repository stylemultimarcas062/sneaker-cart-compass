import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { CartItem } from "./format";

export async function priceItems(items: { productId: string; size: string; qty: number }[]) {
  const ids = [...new Set(items.map((i) => i.productId))];
  const { data, error } = await supabaseAdmin.from("products").select("id,slug,name,price_cents,image_url,active").in("id", ids);
  if (error) throw new Error("Falha ao carregar produtos");
  const out: CartItem[] = [];
  for (const i of items) {
    const p = data.find((d) => d.id === i.productId && d.active);
    if (!p) continue;
    out.push({ productId: p.id, slug: p.slug, name: p.name, size: i.size, qty: i.qty, price_cents: p.price_cents, image_url: p.image_url });
  }
  return out;
}
