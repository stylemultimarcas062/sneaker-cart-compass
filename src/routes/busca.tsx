import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { CatalogPage } from "@/components/store/CatalogPage";
import { searchCatalogProducts } from "@/lib/catalog";
import { productsQuery } from "@/lib/queries";

export const Route = createFileRoute("/busca")({
  validateSearch: (search: Record<string, unknown>): { q?: string } => ({ ...(typeof search["q"] === "string" ? { q: (search["q"] as string).slice(0, 100) } : {}) }),
  head: () => ({ meta: [
    { title: "Buscar produtos — Style Multimarcas" },
    { name: "description", content: "Busque produtos no catálogo da Style Multimarcas." },
    { property: "og:title", content: "Buscar produtos — Style Multimarcas" },
    { property: "og:description", content: "Encontre seu estilo na Style Multimarcas." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  component: SearchPage,
});

function SearchPage() {
  const { q = "" } = Route.useSearch();
  const { data } = useSuspenseQuery(productsQuery);
  return <CatalogPage title={q ? `Resultados para “${q}”` : "Buscar produtos"} description={q ? "Produtos encontrados no catálogo." : "Use o campo de busca no topo para encontrar um produto."} products={q ? searchCatalogProducts(data, q) : []} />;
}
