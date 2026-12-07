import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useCart } from "@/lib/cart";
import { brl } from "@/lib/format";
import { productsQuery, settingsQuery } from "@/lib/queries";
import { ProductImage } from "@/components/store/ProductImage";
import { Button } from "@/components/ui/button";

export function OrderBump() {
  const { items, add } = useCart();
  const { data: settings } = useQuery(settingsQuery);
  const { data: products } = useQuery(productsQuery);
  const product = settings?.bump_enabled ? products?.find((p) => p.id === settings.bump_product_id) : undefined;
  const [size, setSize] = useState("");
  if (!product || items.some((i) => i.productId === product.id)) return null;
  const chosen = size || product.sizes[0] || "Único";
  return (
    <section aria-label="Oferta especial" className="rounded-lg border-2 border-dashed border-accent bg-accent/10 p-4">
      <p className="mb-3 font-display text-2xl uppercase text-accent">{settings?.bump_title}</p>
      <div className="grid grid-cols-[64px_minmax(0,1fr)] gap-3">
        <div className="h-16 w-16 overflow-hidden rounded"><ProductImage src={product.image_url} alt={product.name} /></div>
        <div className="min-w-0 text-sm">
          <p className="font-semibold">{product.name}</p>
          <p className="text-muted-foreground">{settings?.bump_text}</p>
          <p className="mt-1">{product.compare_cents ? <s className="mr-2 text-muted-foreground">{brl(product.compare_cents)}</s> : null}<strong className="text-primary">{brl(product.price_cents)}</strong></p>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        {product.sizes.length > 1 ? (
          <select aria-label="Tamanho da oferta" value={chosen} onChange={(e) => setSize(e.target.value)} className="h-10 min-w-0 rounded-md border border-input bg-background px-3 text-sm">
            {product.sizes.map((s) => <option key={s} value={s}>Tamanho {s}</option>)}
          </select>
        ) : <span />}
        <Button type="button" onClick={() => add({ productId: product.id, slug: product.slug, name: product.name, size: chosen, qty: 1, price_cents: product.price_cents, image_url: product.image_url })}><Plus className="h-4 w-4" /> Adicionar</Button>
      </div>
    </section>
  );
}
