import { createFileRoute, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { CatalogPage } from "@/components/store/CatalogPage";
import { filterCatalogProducts, findCatalogEntry, getCategory } from "@/lib/catalog";
import { productsQuery } from "@/lib/queries";

function resolve(categorySlug: string, entrySlug: string) {
  const category = getCategory(categorySlug);
  const found = category ? findCatalogEntry(category, entrySlug) : undefined;
  return category && found ? { category, entry: found.entry } : undefined;
}

export const Route = createFileRoute("/categoria/$category_/$subcategory")({
  beforeLoad: ({ params }) => { if (!resolve(params.category, params.subcategory)) throw notFound(); },
  head: ({ params }) => {
    const resolved = resolve(params.category, params.subcategory);
    const title = `${resolved?.entry.label ?? "Subcategoria"} — Style Multimarcas`;
    const description = resolved ? `${resolved.entry.label} em ${resolved.category.label} na Style Multimarcas.` : "Categoria não encontrada.";
    return { meta: [
      { title }, { name: "description", content: description },
      { property: "og:title", content: title }, { property: "og:description", content: description },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      ...(resolved ? [] : [{ name: "robots", content: "noindex" }]),
    ] };
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  component: SubcategoryPage,
  notFoundComponent: () => <div className="mx-auto max-w-xl px-4 py-24 text-center"><h1 className="font-display text-4xl">Subcategoria não encontrada</h1></div>,
});

function SubcategoryPage() {
  const { category: categorySlug, subcategory } = Route.useParams();
  const { data } = useSuspenseQuery(productsQuery);
  const resolved = resolve(categorySlug, subcategory);
  if (!resolved) return null;
  return <CatalogPage title={resolved.entry.label} description={`${resolved.entry.label} em ${resolved.category.label}.`} products={filterCatalogProducts(data, categorySlug, subcategory)} category={resolved.category} entry={resolved.entry} />;
}
