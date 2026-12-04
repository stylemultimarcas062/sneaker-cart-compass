export const brl = (cents: number) =>
  (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export type CartItem = { productId: string; slug: string; name: string; size: string; qty: number; price_cents: number; image_url: string };
export const cartTotal = (items: CartItem[]) => items.reduce((s, i) => s + i.qty * i.price_cents, 0);
export const PIX_DISCOUNT = 0.05;
export const orderTotal = (subtotal: number, method: string) => (method === "pix" ? Math.round(subtotal * (1 - PIX_DISCOUNT)) : subtotal);
