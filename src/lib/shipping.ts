import { z } from "zod";
import { orderTotal } from "./format";

export const FREE_SHIPPING_CENTS = 29900;
export const shippingFields = [
  ["shipping_weight_kg", "Peso embalado (kg)"],
  ["shipping_height_cm", "Altura (cm)"],
  ["shipping_width_cm", "Largura (cm)"],
  ["shipping_length_cm", "Comprimento (cm)"],
] as const;
export type ShippingField = (typeof shippingFields)[number][0];
export const shippingFormValues = (p?: Partial<Record<ShippingField, number | null>>) => ({
  shipping_weight_kg: p?.shipping_weight_kg?.toString() ?? "",
  shipping_height_cm: p?.shipping_height_cm?.toString() ?? "",
  shipping_width_cm: p?.shipping_width_cm?.toString() ?? "",
  shipping_length_cm: p?.shipping_length_cm?.toString() ?? "",
});
export const shippingRowValues = (p: Record<ShippingField, string>) => ({
  shipping_weight_kg: p.shipping_weight_kg ? Number(p.shipping_weight_kg.replace(",", ".")) : null,
  shipping_height_cm: p.shipping_height_cm ? Number(p.shipping_height_cm.replace(",", ".")) : null,
  shipping_width_cm: p.shipping_width_cm ? Number(p.shipping_width_cm.replace(",", ".")) : null,
  shipping_length_cm: p.shipping_length_cm ? Number(p.shipping_length_cm.replace(",", ".")) : null,
});
export const packageSchema = z.object({
  weight: z.number().positive().max(120),
  height: z.number().min(1).max(100),
  width: z.number().min(1).max(100),
  length: z.number().min(1).max(100),
});
export type ShippingOption = { id: number; name: string; company: string; cost_cents: number; price_cents: number; days_min: number | null; days_max: number | null };
export type ShippingResult = { enabled: boolean; options: ShippingOption[]; error: string | null };

export function isExpressShipping(option: ShippingOption): boolean {
  return option.days_min !== null && option.days_max !== null
    && option.days_min >= 1 && option.days_min <= option.days_max && option.days_max <= 3;
}

export function prioritizeExpressShipping(options: ShippingOption[]): ShippingOption[] {
  return [...options].sort((a, b) => Number(isExpressShipping(b)) - Number(isExpressShipping(a))
    || (isExpressShipping(a) && isExpressShipping(b) ? (a.days_max ?? 3) - (b.days_max ?? 3) : 0)
    || a.cost_cents - b.cost_cents);
}

const quoteSchema = z.object({
  id: z.number().int().positive(), name: z.string(),
  company: z.object({ name: z.string() }),
  price: z.union([z.number(), z.string().regex(/^\d+(\.\d+)?$/).transform(Number)]).pipe(z.number().finite().nonnegative()),
  delivery_time: z.number().int().nonnegative().optional(),
  delivery_range: z.object({ min: z.number().int().nonnegative(), max: z.number().int().nonnegative() }).optional(),
  error: z.unknown().optional(), has_error: z.boolean().optional(),
});

export function normalizeShippingQuotes(raw: unknown, subtotal: number): ShippingOption[] {
  if (!Array.isArray(raw)) throw new Error("Resposta de frete inválida");
  return raw.flatMap((entry: unknown) => {
    const parsed = quoteSchema.safeParse(entry);
    if (!parsed.success || parsed.data.error || parsed.data.has_error) return [];
    const q = parsed.data;
    const cost = Math.round(q.price * 100);
    return [{ id: q.id, name: q.name, company: q.company.name, cost_cents: cost,
      price_cents: subtotal >= FREE_SHIPPING_CENTS ? 0 : cost,
      days_min: q.delivery_range?.min ?? q.delivery_time ?? null,
      days_max: q.delivery_range?.max ?? q.delivery_time ?? null }];
  }).sort((a, b) => a.cost_cents - b.cost_cents);
}

export const totalWithShipping = (subtotal: number, method: string, shippingCents: number) => orderTotal(subtotal, method) + shippingCents;

export function selectShipping(result: ShippingResult, id?: number, expectedPrice?: number) {
  if (!result.enabled) return null;
  if (result.error) throw new Error(result.error);
  const option = result.options.find((o) => o.id === id);
  if (!option) throw new Error("Escolha uma opção de envio disponível.");
  if (option.price_cents !== expectedPrice) throw new Error("O frete mudou. Atualize as opções de envio e confirme novamente.");
  return option;
}