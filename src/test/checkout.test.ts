import { describe, expect, it } from "vitest";
import { maskCep, maskPhone, isValidPhone, installmentValue, paymentMethodSchema } from "@/lib/checkout";
import { orderTotal } from "@/lib/format";

describe("checkout", () => {
  it("não permite boleto em novos pedidos", () => {
    expect(paymentMethodSchema.safeParse("boleto").success).toBe(false);
    expect(paymentMethodSchema.safeParse("pix").success).toBe(true);
    expect(paymentMethodSchema.safeParse("cartao").success).toBe(true);
  });
  it("formata CEP", () => expect(maskCep("74000123")).toBe("74000-123"));
  it("formata celular", () => expect(maskPhone("62981728550")).toBe("(62) 98172-8550"));
  it("valida telefone", () => { expect(isValidPhone("(62) 98172-8550")).toBe(true); expect(isValidPhone("6298")).toBe(false); });
  it("Pix tem 5% de desconto", () => expect(orderTotal(19990, "pix")).toBe(18991));
  it("cartão em 6x sem juros", () => expect(installmentValue(19990)).toBe(3332));
});
