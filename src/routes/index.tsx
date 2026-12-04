import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Truck, CreditCard, RefreshCw, ShieldCheck } from "lucide-react";
import { HeroBanners } from "@/components/store/HeroBanners";
import { StoreLayout } from "@/components/store/Layout";
import { ProductCard } from "@/components/store/ProductCard";
import { productsQuery } from "@/lib/queries";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Style Multimarcas — Tênis com estilo e preço justo" },
      { name: "description", content: "Tênis das melhores marcas a partir de R$ 199,90. Parcele em 6x sem juros ou pague no Pix com desconto." },
      { property: "og:title", content: "Style Multimarcas — Tênis com estilo" },
      { property: "og:description", content: "Tênis a partir de R$ 199,90 em 6x sem juros." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  component: Index,
});

function Index() {
  const { data: products } = useSuspenseQuery(productsQuery);
  return (
    <StoreLayout>
      <HeroBanners />
      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 py-5 text-xs sm:text-sm md:grid-cols-4">
          {[[Truck, "Frete grátis acima de R$ 299"], [CreditCard, "6x sem juros"], [RefreshCw, "Troca grátis em 7 dias"], [ShieldCheck, "Compra segura"]].map(([Icon, t]) => {
            const I = Icon as typeof Truck;
            return <div key={t as string} className="flex items-center gap-2"><I className="h-5 w-5 shrink-0 text-primary" /><span>{t as string}</span></div>;
          })}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-8 md:py-12">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="font-display text-3xl md:text-4xl">Tênis <span className="text-primary">em alta</span></h2>
          <Link to="/tenis" className="text-sm text-primary hover:underline">Ver tudo</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 md:gap-6">
          {products.slice(0, 8).map((p, i) => <ProductCard key={p.id} p={p} eager={i < 4} />)}
        </div>
      </section>
    </StoreLayout>
  );
}
