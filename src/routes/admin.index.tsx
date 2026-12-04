import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { brl } from "@/lib/format";

export const Route = createFileRoute("/admin/")({ component: Dashboard });

function Dashboard() {
  const { data } = useQuery({
    queryKey: ["admin", "dash"],
    queryFn: async () => {
      const since = new Date(Date.now() - 30 * 864e5).toISOString();
      const [o, c] = await Promise.all([
        supabase.from("orders").select("id,number,customer_name,total_cents,status,created_at").gte("created_at", since).order("created_at", { ascending: false }),
        supabase.from("carts").select("id,status,total_cents,updated_at,items"),
      ]);
      return { orders: o.data ?? [], carts: c.data ?? [] };
    },
  });
  const orders = data?.orders ?? [];
  const carts = data?.carts ?? [];
  const valid = orders.filter((o) => o.status !== "cancelado");
  const revenue = valid.reduce((s, o) => s + o.total_cents, 0);
  const hourAgo = Date.now() - 3600e3;
  const abandoned = carts.filter((c) => c.status === "open" && c.total_cents > 0 && new Date(c.updated_at).getTime() < hourAgo);
  const active = carts.filter((c) => c.status === "open" && c.total_cents > 0 && new Date(c.updated_at).getTime() >= hourAgo);
  const stats = [
    ["Vendas (30 dias)", brl(revenue)],
    ["Pedidos (30 dias)", String(valid.length)],
    ["Ticket médio", brl(valid.length ? Math.round(revenue / valid.length) : 0)],
    ["Carrinhos ativos agora", String(active.length)],
    ["Carrinhos abandonados", `${abandoned.length} • ${brl(abandoned.reduce((s, c) => s + c.total_cents, 0))}`],
  ];
  return (
    <div className="space-y-8">
      <h1 className="font-display text-4xl">Visão geral</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map(([l, v]) => (
          <div key={l} className="rounded-lg border border-border bg-card p-4"><p className="text-xs text-muted-foreground">{l}</p><p className="mt-1 text-xl font-bold">{v}</p></div>
        ))}
      </div>
      <div className="rounded-lg border border-border bg-card p-4">
        <div className="mb-3 flex justify-between"><h2 className="font-semibold">Últimos pedidos</h2><Link to="/admin/pedidos" className="text-sm text-primary">Ver todos</Link></div>
        {orders.length === 0 && <p className="text-sm text-muted-foreground">Nenhum pedido ainda.</p>}
        {orders.slice(0, 8).map((o) => (
          <div key={o.id} className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-4 border-t border-border py-2 text-sm">
            <span className="truncate">#{o.number} • {o.customer_name}</span><span className="text-muted-foreground">{o.status}</span><span className="font-medium">{brl(o.total_cents)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
