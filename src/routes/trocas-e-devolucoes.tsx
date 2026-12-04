import { createFileRoute } from "@tanstack/react-router";
import { StoreLayout } from "@/components/store/Layout";

export const Route = createFileRoute("/trocas-e-devolucoes")({
  head: () => ({ meta: [
    { title: "Trocas e devoluções — Style Multimarcas" },
    { name: "description", content: "Saiba como solicitar troca ou devolução na Style Multimarcas." },
    { property: "og:title", content: "Trocas e devoluções — Style Multimarcas" },
    { property: "og:description", content: "Orientações para troca e devolução de produtos." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Returns,
});

function Returns() {
  return <StoreLayout><article className="mx-auto max-w-3xl px-4 py-12"><p className="text-xs font-bold uppercase tracking-widest text-primary">Atendimento Style</p><h1 className="mt-2 font-display text-5xl">Trocas e devoluções</h1><p className="mt-4 text-muted-foreground">Você pode solicitar troca em até 7 dias após o recebimento. O produto deve estar sem sinais de uso, com etiquetas e embalagem original.</p><div className="mt-8 space-y-4 rounded-lg border border-border bg-card p-6 text-sm"><h2 className="font-display text-2xl">Como solicitar</h2><p className="text-muted-foreground">Chame nosso atendimento pelo WhatsApp e informe o número do pedido, o produto e o motivo da solicitação. Nossa equipe vai orientar os próximos passos.</p><p className="text-muted-foreground">Não envie o produto antes de receber as instruções do atendimento.</p></div></article></StoreLayout>;
}
