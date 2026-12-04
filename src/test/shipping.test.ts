import { describe, expect, it } from "vitest";
import { normalizeShippingQuotes, packageSchema, selectShipping, totalWithShipping } from "@/lib/shipping";

const quotes = [
  { id: 1, name: "PAC", company: { name: "Correios" }, price: 21.5, delivery_range: { min: 4, max: 6 } },
  { id: 2, name: "SEDEX", company: { name: "Correios" }, price: 30, delivery_time: 2 },
  { id: 17, name: "Mini Envios", error: "Peso excedido" },
];
describe("SuperFrete", () => {
  it("usa o padrão informado de 2 kg e 15 x 25 x 35 cm", () => {
    expect(packageSchema.parse({ weight: 2, height: 15, width: 25, length: 35 })).toEqual({ weight: 2, height: 15, width: 25, length: 35 });
    expect(packageSchema.safeParse({ weight: 0, height: 15, width: 25, length: 35 }).success).toBe(false);
  });
  it("remove serviços indisponíveis e converte reais para centavos", () => {
    const options = normalizeShippingQuotes(quotes, 19990);
    expect(options.map((o) => o.id)).toEqual([1, 2]);
    expect(options[0]?.price_cents).toBe(2150);
    expect(options[0]?.days_max).toBe(6);
  });
  it("preserva frete grátis a partir de R$ 299", () => {
    expect(normalizeShippingQuotes(quotes, 29899)[0]?.price_cents).toBe(2150);
    expect(normalizeShippingQuotes(quotes, 29900)[0]?.price_cents).toBe(0);
    expect(normalizeShippingQuotes(quotes, 29900)[0]?.cost_cents).toBe(2150);
  });
  it("não desconta Pix do custo de frete", () => expect(totalWithShipping(19990, "pix", 2150)).toBe(21141));
  it("rejeita serviço ou valor de frete manipulado", () => {
    const result = { enabled: true, options: normalizeShippingQuotes(quotes, 19990), error: null };
    expect(() => selectShipping(result, 999, 2150)).toThrow();
    expect(() => selectShipping(result, 1, 1)).toThrow();
    expect(selectShipping(result, 1, 2150)?.name).toBe("PAC");
  });
  it("não deixa criar pedido sem cotação enquanto SuperFrete está ativa", () => {
    expect(() => selectShipping({ enabled: true, options: [], error: "Indisponível" })).toThrow("Indisponível");
    expect(selectShipping({ enabled: false, options: [], error: null })).toBeNull();
  });
});