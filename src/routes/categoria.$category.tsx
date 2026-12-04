import { createFileRoute, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { CatalogPage } from "@/components/store/CatalogPage";
import { filterCatalogProducts, getCategory } from "@/lib/catalog";
import { productsQuery } from "@/lib/queries";

export const Route = createFileRoute("/categoria/$category")({
  beforeLoad: ({ params }) => { if (!getCategory(params.category)) throw notFound(); },
  head: ({ params }) => {
    const category = getCategory(params.category);
    const title = `${category?.label ?? "Categoria"} — Style Multimarcas`;
    const description = category?.description ?? "Confira esta categoria na Style Multimarcas.";
    return { meta: [
      { title }, { name: "description", content: description },
      { property: "og:title", content: title }, { property: "og:description", content: description },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      ...(category ? [] : [{ name: "robots", content: "noindex" }]),
    ] };
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  component: CategoryPage,
  notFoundComponent: CategoryNotFound,
});

function CategoryPage() {
  const { category: slug } = Route.useParams();
  const { data } = useSuspenseQuery(productsQuery);
  const category = getCategory(slug);
  if (!category) return null;
  return <CatalogPage title={category.label} description={category.description} products={filterCatalogProducts(data, slug)} category={category} />;
}

function CategoryNotFound() {
  return <div className="mx-auto max-w-xl px-4 py-24 text-center"><h1 className="font-display text-4xl">Categoria não encontrada</h1></div>;
}
