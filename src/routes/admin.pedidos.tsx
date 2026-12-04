import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { brl } from "@/lib/format";
import { fmtDate, ItemsList, waLink } from "@/components/store/admin-shared";

export const Route = createFileRoute("/admin/pedidos")({
  head: () => ({ meta: [{ title: "Gerenciar pedidos — Style Multimarcas" }, { name: "description", content: "Acompanhe pedidos e envios da Style Multimarcas." }, { property: "og:title", content: "Gerenciar pedidos — Style Multimarcas" }, { property: "og:description", content: "Pedidos e envios da loja." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: Orders,
});
const STATUSES = ["pendente", "pago", "enviado", "entregue", "cancelado"];
const PAY: Record<string, string> = { pix: "Pix", cartao: "Cartão", boleto: "Boleto" };

function Orders() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({
    queryKey: ["admin", "orders"],
    queryFn: async () => (await supabase.from("orders").select("*").order("created_at", { ascending: false })).data ?? [],
  });
  const upd = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("orders").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Status atualizado"); qc.invalidateQueries({ queryKey: ["admin"] }); },
  });
  return (
    <div className="space-y-4">
      <h1 className="font-display text-4xl">Pedidos</h1>
      {data.length === 0 && <p className="text-muted-foreground">Nenhum pedido ainda.</p>}
      {data.map((o) => {
        const wa = waLink(o.phone, `Olá ${o.customer_name}! Aqui é da Style Multimarcas sobre o seu pedido #${o.number}.`);
        return (
          <div key={o.id} className="rounded-lg border border-border bg-card p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><p className="font-semibold">#{o.number} • {o.customer_name}</p><p className="text-xs text-muted-foreground">{fmtDate(o.created_at)} • {PAY[o.payment_method] ?? o.payment_method}</p></div>
              <div className="flex items-center gap-3">
                <span className="font-bold">{brl(o.total_cents)}</span>
                <select value={o.status} onChange={(e) => upd.mutate({ id: o.id, status: e.target.value })} className="rounded-md border border-input bg-background px-2 py-1 text-sm" aria-label="Status">
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              <ItemsList items={o.items} />
              <div className="text-sm text-muted-foreground">
                <p>{o.email} • {o.phone}</p>
                <p>{o.address} — {o.city}/{o.state} — CEP {o.cep}</p>
                {o.shipping_service_name && <p className="mt-2 text-foreground">{o.shipping_service_name} • {o.shipping_cents === 0 ? "Frete grátis" : brl(o.shipping_cents)}{o.shipping_delivery_days !== null ? ` • ${o.shipping_delivery_days} dias úteis após postagem` : ""}</p>}
                {o.shipping_service_name && <p className="text-xs">Custo cotado: {brl(o.shipping_cost_cents)}</p>}
                {wa && <a href={wa} target="_blank" rel="noreferrer" className="text-primary underline">Chamar no WhatsApp</a>}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
