import { createFileRoute } from "@tanstack/react-router";
import { StoreLayout } from "@/components/store/Layout";

export const Route = createFileRoute("/guia-de-medidas")({
  head: () => ({ meta: [
    { title: "Guia de medidas — Style Multimarcas" },
    { name: "description", content: "Consulte o guia de medidas da Style Multimarcas antes de escolher seu produto." },
    { property: "og:title", content: "Guia de medidas — Style Multimarcas" },
    { property: "og:description", content: "Tire suas dúvidas sobre tamanhos e medidas." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: SizeGuide,
});

function SizeGuide() {
  return <StoreLayout><article className="mx-auto max-w-3xl px-4 py-12"><p className="text-xs font-bold uppercase tracking-widest text-primary">Atendimento Style</p><h1 className="mt-2 font-display text-5xl">Guia de medidas</h1><p className="mt-4 text-muted-foreground">As medidas podem variar conforme o modelo e o fabricante. Consulte a descrição de cada produto e, se ainda tiver dúvidas, fale com nosso atendimento pelo WhatsApp antes de finalizar a compra.</p><div className="mt-8 rounded-lg border border-border bg-card p-6"><h2 className="font-display text-2xl">Como medir seu pé</h2><ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-muted-foreground"><li>Coloque uma folha de papel no chão, encostada na parede.</li><li>Pise na folha com o calcanhar encostado na parede.</li><li>Marque a ponta do dedo mais comprido e meça a distância até o calcanhar.</li><li>Compare a medida em centímetros com a informação do modelo escolhido.</li></ol></div></article></StoreLayout>;
}
