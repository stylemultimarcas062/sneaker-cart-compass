import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { brl } from "@/lib/format";
import { fmtDate, ItemsList, waLink } from "@/components/store/admin-shared";

export const Route = createFileRoute("/admin/carrinhos")({ component: Carts });

function Carts() {
  const [tab, setTab] = useState<"abandoned" | "active" | "converted">("abandoned");
  const { data = [] } = useQuery({
    queryKey: ["admin", "carts"],
    queryFn: async () => (await supabase.from("carts").select("*").order("updated_at", { ascending: false })).data ?? [],
  });
  const hourAgo = Date.now() - 3600e3;
  const list = data.filter((c) => {
    if (tab === "converted") return c.status === "converted";
    if (c.status !== "open" || c.total_cents === 0) return false;
    const old = new Date(c.updated_at).getTime() < hourAgo;
    return tab === "abandoned" ? old : !old;
  });
  const tabs = [["abandoned", "Abandonados (+1h)"], ["active", "Ativos agora"], ["converted", "Viraram pedido"]] as const;
  return (
    <div className="space-y-4">
      <h1 className="font-display text-4xl">Carrinhos</h1>
      <p className="text-sm text-muted-foreground">Todo mundo que adicionou produtos ao carrinho. Nome e contato aparecem quando a pessoa preenche no checkout.</p>
      <div className="flex flex-wrap gap-2">
        {tabs.map(([v, l]) => <button key={v} onClick={() => setTab(v)} className={`rounded-full border px-4 py-1.5 text-sm ${tab === v ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>{l}</button>)}
      </div>
      {list.length === 0 && <p className="text-muted-foreground">Nada por aqui.</p>}
      {list.map((c) => {
        const wa = waLink(c.phone, `Oi${c.customer_name ? " " + c.customer_name : ""}! Vi que você deixou uns tênis no carrinho da Style Multimarcas. Posso te ajudar a finalizar?`);
        return (
          <div key={c.id} className="rounded-lg border border-border bg-card p-4">
            <div className="flex flex-wrap justify-between gap-2">
              <div><p className="font-semibold">{c.customer_name || "Visitante anônimo"}</p><p className="text-xs text-muted-foreground">{[c.email, c.phone].filter(Boolean).join(" • ") || "Sem contato"} • atualizado {fmtDate(c.updated_at)}</p></div>
              <span className="font-bold">{brl(c.total_cents)}</span>
            </div>
            <div className="mt-2"><ItemsList items={c.items} /></div>
            {wa && tab !== "converted" && <a href={wa} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-primary underline">Recuperar pelo WhatsApp</a>}
          </div>
        );
      })}
    </div>
  );
}
