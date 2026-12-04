import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { CatalogPage } from "@/components/store/CatalogPage";
import { filterPromotions } from "@/lib/catalog";
import { productsQuery } from "@/lib/queries";

export const Route = createFileRoute("/promocoes")({
  head: () => ({ meta: [
    { title: "Promoções — Style Multimarcas" },
    { name: "description", content: "Produtos com preços promocionais e desconto no Pix na Style Multimarcas." },
    { property: "og:title", content: "Promoções — Style Multimarcas" },
    { property: "og:description", content: "Aproveite as ofertas da Style Multimarcas." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  component: Promotions,
});

function Promotions() {
  const { data } = useSuspenseQuery(productsQuery);
  return <CatalogPage title="Promoções" description="Ofertas selecionadas para você renovar o estilo pagando menos." products={filterPromotions(data)} />;
}
