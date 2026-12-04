import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { CatalogPage } from "@/components/store/CatalogPage";
import { productsQuery } from "@/lib/queries";

export const Route = createFileRoute("/produtos")({
  head: () => ({ meta: [
    { title: "Todos os produtos — Style Multimarcas" },
    { name: "description", content: "Confira todos os produtos da Style Multimarcas: tênis, roupas e acessórios." },
    { property: "og:title", content: "Todos os produtos — Style Multimarcas" },
    { property: "og:description", content: "Explore o catálogo completo da Style Multimarcas." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  component: Products,
});

function Products() {
  const { data } = useSuspenseQuery(productsQuery);
  return <CatalogPage title="Todos os produtos" description="Explore o catálogo completo e encontre seu próximo estilo." products={data} />;
}
