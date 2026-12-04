import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const getShippingQuotes = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({
    cep: z.string().regex(/^\d{8}$/),
    items: z.array(z.object({ productId: z.string().uuid(), size: z.string().max(10), qty: z.number().int().min(1).max(20) })).min(1).max(50),
  }).parse(input))
  .handler(async ({ data }) => {
    const { priceItems } = await import("./store.server");
    const { quoteShipping } = await import("./shipping.server");
    const items = await priceItems(data.items);
    if (items.length !== data.items.length) throw new Error("Um produto não está mais disponível.");
    return quoteShipping(data.cep, items);
  });