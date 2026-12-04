import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight, PackageOpen } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";
import type { CatalogCategory, CatalogEntry } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";
import { StoreLayout } from "./Layout";
import { Button } from "@/components/ui/button";

type Product = Tables<"products">;

type Props = {
  title: string;
  description: string;
  products: Product[];
  category?: CatalogCategory;
  entry?: CatalogEntry;
};

export function CatalogPage({ title, description, products, category, entry }: Props) {
  const [sort, setSort] = useState("relevance");
  const list = [...products].sort((a, b) =>
    sort === "low" ? a.price_cents - b.price_cents : sort === "high" ? b.price_cents - a.price_cents : a.sort - b.sort,
  );
  const links = entry?.children ?? category?.children ?? [];

  return (
    <StoreLayout>
      <div className="border-b border-border bg-card">
        <div className="mx-auto max-w-[1440px] px-4 py-8 md:py-12">
          <nav aria-label="Navegação estrutural" className="mb-4 flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-primary">Início</Link>
            {category && <><ChevronRight className="h-3 w-3" /><Link to="/categoria/$category" params={{ category: category.slug }} className="hover:text-primary">{category.label}</Link></>}
            {entry && <><ChevronRight className="h-3 w-3" /><span className="text-foreground">{entry.label}</span></>}
          </nav>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 sm:flex sm:flex-wrap sm:justify-between">
            <div className="min-w-0">
              <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-primary">Style Multimarcas</p>
              <h1 className="font-display text-4xl uppercase leading-none sm:text-5xl md:text-6xl">{title}</h1>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{description}</p>
              <p className="mt-2 text-xs text-muted-foreground">{list.length} {list.length === 1 ? "produto" : "produtos"}</p>
            </div>
            <select value={sort} onChange={(event) => setSort(event.target.value)} className="w-fit rounded-md border border-input bg-background px-3 py-2 text-sm" aria-label="Ordenar produtos">
              <option value="relevance">Mais relevantes</option>
              <option value="low">Menor preço</option>
              <option value="high">Maior preço</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-4 py-8 md:py-10">
        {links.length > 0 && (
          <div className="mb-8 flex gap-2 overflow-x-auto pb-2" aria-label="Subcategorias">
            {links.map((item) => (
              <Button key={item.slug} asChild variant="outline" size="sm" className="shrink-0">
                <Link to="/categoria/$category/$subcategory" params={{ category: category?.slug ?? "tenis", subcategory: item.slug }}>{item.label}</Link>
              </Button>
            ))}
          </div>
        )}

        {list.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 md:gap-x-6 lg:grid-cols-4 xl:grid-cols-5">
            {list.map((product, index) => <ProductCard key={product.id} p={product} eager={index < 5} />)}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <PackageOpen className="mx-auto h-10 w-10 text-primary" />
            <h2 className="mt-4 font-display text-3xl">Novidades chegando</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">Esta categoria está pronta para receber produtos. Enquanto isso, confira os itens já disponíveis na loja.</p>
            <Button asChild className="mt-6"><Link to="/produtos">Ver todos os produtos</Link></Button>
          </div>
        )}
      </div>
    </StoreLayout>
  );
}
