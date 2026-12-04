import { z } from "zod";

export const paymentMethodSchema = z.enum(["pix", "cartao"]);
export type PaymentMethod = z.infer<typeof paymentMethodSchema>;

export const onlyDigits = (v: string) => v.replace(/\D/g, "");
export const maskCep = (v: string) => { const d = onlyDigits(v).slice(0, 8); return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d; };
export const maskPhone = (v: string) => {
  const d = onlyDigits(v).slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};
export const isValidPhone = (v: string) => { const n = onlyDigits(v).length; return n === 10 || n === 11; };
export const isValidCep = (v: string) => onlyDigits(v).length === 8;
export const MAX_INSTALLMENTS = 6;
export const installmentValue = (totalCents: number) => Math.ceil(totalCents / MAX_INSTALLMENTS);
