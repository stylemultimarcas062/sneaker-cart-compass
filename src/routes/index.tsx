import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Truck, CreditCard, RefreshCw, ShieldCheck, Shirt, Footprints, Layers3, Gem, Snowflake, BriefcaseBusiness, BadgePercent, PanelsTopLeft, ShoppingBag, type LucideIcon } from "lucide-react";
import { HeroBanners } from "@/components/store/HeroBanners";
import { StoreLayout } from "@/components/store/Layout";
import { ProductCard } from "@/components/store/ProductCard";
import { Newsletter } from "@/components/store/Newsletter";
import { productsQuery } from "@/lib/queries";
import { filterCatalogProducts, filterPromotions } from "@/lib/catalog";
import type { Tables } from "@/integrations/supabase/types";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Style Multimarcas — Um novo estilo em cada passo" },
    { name: "description", content: "Tênis, roupas e acessórios com estilo e preço justo. Envios para todo o Brasil e 5% de desconto no Pix." },
    { property: "og:title", content: "Style Multimarcas — Um novo estilo em cada passo" },
    { property: "og:description", content: "Tênis, roupas e acessórios com estilo e preço justo." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  component: Index,
});

const tiles: { label: string; slug: string; icon: LucideIcon; promo?: boolean }[] = [
  { label: "Tênis", slug: "tenis", icon: Footprints },
  { label: "Camisetas", slug: "camisetas", icon: Shirt },
  { label: "Chinelos", slug: "chinelos", icon: PanelsTopLeft },
  { label: "Bermudas", slug: "bermudas", icon: Layers3 },
  { label: "Calças", slug: "calcas", icon: ShoppingBag },
  { label: "Conjuntos", slug: "conjuntos", icon: Gem },
  { label: "Inverno", slug: "inverno", icon: Snowflake },
  { label: "Acessórios", slug: "acessorios", icon: BriefcaseBusiness },
  { label: "Promoções", slug: "promocoes", icon: BadgePercent, promo: true },
];

function SectionTitle({ children }: { children: string }) {
  return <h2 className="text-center font-display text-3xl uppercase tracking-wide md:text-4xl"><span className="mr-3 text-primary">•</span>{children}<span className="ml-3 text-primary">•</span></h2>;
}

function ShelfLink({ target }: { target: "products" | "promotions" | "tenis" }) {
  const className = "inline-flex rounded-md border border-primary px-6 py-2 text-sm font-bold uppercase text-primary transition hover:bg-primary hover:text-primary-foreground";
  if (target === "promotions") return <Link to="/promocoes" className={className}>Ver todos</Link>;
  if (target === "tenis") return <Link to="/categoria/$category" params={{ category: "tenis" }} className={className}>Ver todos</Link>;
  return <Link to="/produtos" className={className}>Ver todos</Link>;
}

function ProductShelf({ title, products, target = "products" }: { title: string; products: Tables<"products">[]; target?: "products" | "promotions" | "tenis" }) {
  if (!products.length) return null;
  return (
    <section className="mx-auto max-w-[1440px] px-4 py-10 md:py-14">
      <SectionTitle>{title}</SectionTitle>
      <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 md:gap-x-6 lg:grid-cols-4 xl:grid-cols-5">
        {products.slice(0, 10).map((product, index) => <ProductCard key={product.id} p={product} eager={index < 5} />)}
      </div>
      <div className="mt-8 text-center"><ShelfLink target={target} /></div>
    </section>
  );
}

function Index() {
  const { data: products } = useSuspenseQuery(productsQuery);
  const promotions = filterPromotions(products);
  const casual = filterCatalogProducts(products, "tenis", "casuais");
  return (
    <StoreLayout>
      <HeroBanners />

      <section className="mx-auto max-w-[1440px] px-4 py-10 md:py-14" aria-labelledby="categories-title">
        <div id="categories-title"><SectionTitle>Categorias</SectionTitle></div>
        <div className="mt-7 grid grid-cols-3 gap-3 sm:grid-cols-5 md:gap-4 xl:grid-cols-9">
          {tiles.map(({ label, slug, icon: Icon, promo }) => (
            <Link key={slug} to={promo ? "/promocoes" : "/categoria/$category"} params={promo ? {} : { category: slug }} className="group flex aspect-[4/5] min-w-0 flex-col items-center justify-center gap-3 overflow-hidden rounded-lg border border-border bg-card p-3 text-center transition hover:-translate-y-1 hover:border-primary">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-secondary transition group-hover:bg-primary group-hover:text-primary-foreground md:h-20 md:w-20"><Icon className="h-7 w-7 md:h-9 md:w-9" /></span>
              <span className="text-xs font-bold uppercase tracking-wide sm:text-sm">{label}</span>
              <span className="text-[10px] uppercase text-muted-foreground">Confira agora</span>
            </Link>
          ))}
        </div>
      </section>

      <div className="border-y border-border bg-card">
        <ProductShelf title="Os mais vendidos" products={products} />
      </div>
      <ProductShelf title="Slides e tênis da promo" products={promotions} target="promotions" />

      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-5 px-4 py-7 text-xs sm:text-sm md:grid-cols-4">
          {[[Truck, "Envios para todo o Brasil"], [CreditCard, "Parcele em até 6x"], [RefreshCw, "5% de desconto via Pix"], [ShieldCheck, "Compra segura"]].map(([Icon, text]) => {
            const BenefitIcon = Icon as typeof Truck;
            return <div key={text as string} className="flex items-center justify-center gap-3 text-center md:text-left"><BenefitIcon className="h-7 w-7 shrink-0 text-primary" /><span className="font-semibold">{text as string}</span></div>;
          })}
        </div>
      </section>

      <ProductShelf title="Tênis casuais" products={casual} target="tenis" />
      <Newsletter />
    </StoreLayout>
  );
}
