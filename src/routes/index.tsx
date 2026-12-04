import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Truck, CreditCard, RefreshCw, ShieldCheck } from "lucide-react";
import logo from "@/assets/style-multimarcas-logo.jpg.asset.json";
import { StoreLayout } from "@/components/store/Layout";
import { ProductCard } from "@/components/store/ProductCard";
import { Button } from "@/components/ui/button";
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
      <section className="border-b border-border">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 md:grid-cols-2 md:py-20">
          <div>
            <p className="font-display text-xl text-accent">Since 2022</p>
            <h1 className="font-display text-6xl leading-none md:text-8xl">UM NOVO ESTILO <span className="text-primary">EM CADA PASSO</span></h1>
            <p className="mt-4 max-w-md text-muted-foreground">Os tênis mais desejados a partir de R$ 199,90. Parcele em até 6x sem juros ou ganhe 5% de desconto no Pix.</p>
            <Button asChild size="lg" className="mt-6"><Link to="/tenis">Ver todos os tênis</Link></Button>
          </div>
          <img src={logo.url} alt="Style Multimarcas" className="mx-auto w-full max-w-sm rounded-xl" fetchPriority="high" />
        </div>
      </section>
      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-6 text-sm md:grid-cols-4">
          {[[Truck, "Frete grátis acima de R$ 299"], [CreditCard, "6x sem juros"], [RefreshCw, "Troca grátis em 7 dias"], [ShieldCheck, "Compra segura"]].map(([Icon, t]) => {
            const I = Icon as typeof Truck;
            return <div key={t as string} className="flex items-center gap-2"><I className="h-5 w-5 shrink-0 text-primary" /><span>{t as string}</span></div>;
          })}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="font-display text-4xl">Tênis <span className="text-primary">em alta</span></h2>
          <Link to="/tenis" className="text-sm text-primary hover:underline">Ver tudo</Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 md:gap-6">
          {products.slice(0, 8).map((p, i) => <ProductCard key={p.id} p={p} eager={i < 4} />)}
        </div>
      </section>
    </StoreLayout>
  );
}
