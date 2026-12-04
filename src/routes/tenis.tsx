import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { StoreLayout } from "@/components/store/Layout";
import { ProductCard } from "@/components/store/ProductCard";
import { productsQuery } from "@/lib/queries";

export const Route = createFileRoute("/tenis")({
  head: () => ({
    meta: [
      { title: "Tênis casuais — Style Multimarcas" },
      { name: "description", content: "Todos os tênis da Style Multimarcas a partir de R$ 199,90." },
      { property: "og:title", content: "Tênis casuais — Style Multimarcas" },
      { property: "og:description", content: "Todos os tênis a partir de R$ 199,90." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  component: Tenis,
});

function Tenis() {
  const { data } = useSuspenseQuery(productsQuery);
  const [sort, setSort] = useState("relevance");
  const list = [...data].sort((a, b) => sort === "low" ? a.price_cents - b.price_cents : sort === "high" ? b.price_cents - a.price_cents : a.sort - b.sort);
  return (
    <StoreLayout>
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-5xl">Tênis <span className="text-primary">casuais</span></h1>
            <p className="text-sm text-muted-foreground">{data.length} produtos</p>
          </div>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-md border border-input bg-card px-3 py-2 text-sm" aria-label="Ordenar">
            <option value="relevance">Mais relevantes</option>
            <option value="low">Menor preço</option>
            <option value="high">Maior preço</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 md:gap-6">
          {list.map((p, i) => <ProductCard key={p.id} p={p} eager={i < 4} />)}
        </div>
      </div>
    </StoreLayout>
  );
}
