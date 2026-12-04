import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { StoreLayout } from "@/components/store/Layout";
import { ProductImage } from "@/components/store/ProductImage";
import { Button } from "@/components/ui/button";
import { productQuery } from "@/lib/queries";
import { useCart } from "@/lib/cart";
import { brl } from "@/lib/format";
import { track } from "@/lib/tracking";

export const Route = createFileRoute("/produto/$slug")({
  loader: async ({ context, params }) => {
    const p = await context.queryClient.ensureQueryData(productQuery(params.slug));
    if (!p) throw notFound();
    return p;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name} — Style Multimarcas` },
          { name: "description", content: `${loaderData.name} por ${brl(loaderData.price_cents)} em 6x sem juros.` },
          { property: "og:title", content: loaderData.name },
          { property: "og:description", content: `Por ${brl(loaderData.price_cents)} na Style Multimarcas.` },
          { property: "og:type", content: "product" },
          { name: "twitter:card", content: "summary_large_image" },
        ]
      : [{ title: "Produto — Style Multimarcas" }, { name: "robots", content: "noindex" }],
  }),
  component: ProductPage,
  notFoundComponent: () => (
    <StoreLayout><div className="py-24 text-center"><p>Produto não encontrado.</p><Link to="/tenis" className="text-primary">Ver tênis</Link></div></StoreLayout>
  ),
  errorComponent: () => <StoreLayout><p className="py-24 text-center">Não foi possível carregar o produto.</p></StoreLayout>,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const { data: p } = useSuspenseQuery(productQuery(slug));
  const { add, setOpen } = useCart();
  const [size, setSize] = useState("");
  useEffect(() => { if (p) track("ViewContent", p.price_cents); }, [p]);
  if (!p) return null;
  const buy = () => {
    if (!size) { toast.error("Escolha um tamanho"); return; }
    add({ productId: p.id, slug: p.slug, name: p.name, size, qty: 1, price_cents: p.price_cents, image_url: p.image_url });
    track("AddToCart", p.price_cents);
    setOpen(true);
  };
  return (
    <StoreLayout>
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 md:grid-cols-2">
        <div className="aspect-square overflow-hidden rounded-xl border border-border"><ProductImage src={p.image_url} alt={p.name} eager /></div>
        <div>
          <h1 className="font-display text-5xl leading-none">{p.name}</h1>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-bold">{brl(p.price_cents)}</span>
            {p.compare_cents && <span className="text-muted-foreground line-through">{brl(p.compare_cents)}</span>}
          </div>
          <p className="text-sm text-muted-foreground">6x de {brl(Math.round(p.price_cents / 6))} sem juros</p>
          <p className="text-sm font-semibold text-accent">{brl(Math.round(p.price_cents * 0.95))} no Pix (5% off)</p>
          <div className="mt-6">
            <p className="mb-2 text-sm font-medium">Tamanho</p>
            <div className="flex flex-wrap gap-2">
              {p.sizes.map((s) => (
                <button key={s} onClick={() => setSize(s)} className={`h-11 w-12 rounded-md border text-sm font-medium ${size === s ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary"}`}>{s}</button>
              ))}
            </div>
          </div>
          <Button size="lg" className="mt-6 w-full" onClick={buy}>Adicionar ao carrinho</Button>
          {p.description && <p className="mt-6 whitespace-pre-line text-sm text-muted-foreground">{p.description}</p>}
          <ul className="mt-6 space-y-1 text-sm text-muted-foreground">
            <li>• Frete grátis acima de R$ 299</li>
            <li>• Troca grátis em até 7 dias</li>
          </ul>
        </div>
      </div>
    </StoreLayout>
  );
}
