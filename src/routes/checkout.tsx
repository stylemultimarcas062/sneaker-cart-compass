import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";
import { StoreLayout } from "@/components/store/Layout";
import { ProductImage } from "@/components/store/ProductImage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCart } from "@/lib/cart";
import { brl, cartTotal, orderTotal } from "@/lib/format";
import { placeOrder } from "@/lib/store.functions";
import { track } from "@/lib/tracking";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Finalizar compra — Style Multimarcas" },
      { name: "description", content: "Finalize sua compra na Style Multimarcas." },
      { property: "og:title", content: "Finalizar compra — Style Multimarcas" },
      { property: "og:description", content: "Finalize sua compra." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Checkout,
});

const empty = { customer_name: "", email: "", phone: "", cep: "", address: "", city: "", state: "" };

function Checkout() {
  const { items, sessionId, clear, saveContact, setQty } = useCart();
  const [f, setF] = useState(empty);
  const [method, setMethod] = useState<"pix" | "cartao" | "boleto">("pix");
  const [done, setDone] = useState<{ number: number; total_cents: number } | null>(null);
  const place = useServerFn(placeOrder);
  const subtotal = cartTotal(items);
  const total = orderTotal(subtotal, method);
  useEffect(() => { if (items.length) track("InitiateCheckout", subtotal); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const m = useMutation({
    mutationFn: () => place({ data: { ...f, state: f.state.toUpperCase(), sessionId, payment_method: method, items: items.map((i) => ({ productId: i.productId, size: i.size, qty: i.qty })) } }),
    onSuccess: (o) => { track("Purchase", o.total_cents); setDone(o); clear(); },
    onError: () => toast.error("Confira seus dados e tente novamente."),
  });
  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  if (done) return (
    <StoreLayout>
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <CheckCircle2 className="mx-auto h-16 w-16 text-primary" />
        <h1 className="mt-4 font-display text-5xl">Pedido #{done.number} recebido!</h1>
        <p className="mt-2 text-muted-foreground">Total de {brl(done.total_cents)}. Vamos entrar em contato pelo WhatsApp para confirmar o pagamento e o envio.</p>
        <Button asChild className="mt-6"><Link to="/tenis">Continuar comprando</Link></Button>
      </div>
    </StoreLayout>
  );

  if (!items.length) return (
    <StoreLayout><div className="py-24 text-center"><p className="mb-4">Seu carrinho está vazio.</p><Button asChild><Link to="/tenis">Ver tênis</Link></Button></div></StoreLayout>
  );

  return (
    <StoreLayout>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); m.mutate(); }}>
          <h1 className="font-display text-5xl">Finalizar <span className="text-primary">compra</span></h1>
          <section className="space-y-3 rounded-lg border border-border bg-card p-5">
            <h2 className="font-semibold">Seus dados</h2>
            <div><Label htmlFor="nome">Nome completo</Label><Input id="nome" required value={f.customer_name} onChange={set("customer_name")} /></div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><Label htmlFor="email">E-mail</Label><Input id="email" type="email" required value={f.email} onChange={set("email")} onBlur={() => saveContact({ customer_name: f.customer_name, email: f.email, phone: f.phone })} /></div>
              <div><Label htmlFor="tel">WhatsApp</Label><Input id="tel" required value={f.phone} onChange={set("phone")} onBlur={() => saveContact({ customer_name: f.customer_name, email: f.email, phone: f.phone })} /></div>
            </div>
          </section>
          <section className="space-y-3 rounded-lg border border-border bg-card p-5">
            <h2 className="font-semibold">Entrega</h2>
            <div className="grid gap-3 sm:grid-cols-[160px_minmax(0,1fr)]">
              <div><Label htmlFor="cep">CEP</Label><Input id="cep" required value={f.cep} onChange={set("cep")} /></div>
              <div><Label htmlFor="end">Endereço e número</Label><Input id="end" required value={f.address} onChange={set("address")} /></div>
            </div>
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_100px]">
              <div><Label htmlFor="cidade">Cidade</Label><Input id="cidade" required value={f.city} onChange={set("city")} /></div>
              <div><Label htmlFor="uf">UF</Label><Input id="uf" required maxLength={2} value={f.state} onChange={set("state")} /></div>
            </div>
          </section>
          <section className="space-y-3 rounded-lg border border-border bg-card p-5">
            <h2 className="font-semibold">Pagamento</h2>
            {([["pix", "Pix (5% de desconto)"], ["cartao", "Cartão de crédito em até 6x sem juros"], ["boleto", "Boleto bancário"]] as const).map(([v, l]) => (
              <label key={v} className={`flex cursor-pointer items-center gap-3 rounded-md border p-3 ${method === v ? "border-primary" : "border-border"}`}>
                <input type="radio" name="pay" checked={method === v} onChange={() => setMethod(v)} className="accent-primary" /> {l}
              </label>
            ))}
          </section>
          <Button type="submit" size="lg" className="w-full" disabled={m.isPending}>{m.isPending ? "Enviando..." : `Confirmar pedido • ${brl(total)}`}</Button>
        </form>
        <aside className="h-fit space-y-4 rounded-lg border border-border bg-card p-5">
          <h2 className="font-semibold">Resumo</h2>
          {items.map((i) => (
            <div key={i.productId + i.size} className="grid grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-3 text-sm">
              <div className="h-12 w-12 overflow-hidden rounded"><ProductImage src={i.image_url} alt={i.name} /></div>
              <div className="min-w-0"><p className="truncate">{i.name}</p><p className="text-xs text-muted-foreground">Tam. {i.size} • {i.qty}x <button type="button" className="ml-1 underline" onClick={() => setQty(i.productId, i.size, 0)}>remover</button></p></div>
              <span>{brl(i.qty * i.price_cents)}</span>
            </div>
          ))}
          <div className="space-y-1 border-t border-border pt-3 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{brl(subtotal)}</span></div>
            {method === "pix" && <div className="flex justify-between text-accent"><span>Desconto Pix</span><span>-{brl(subtotal - total)}</span></div>}
            <div className="flex justify-between text-lg font-bold"><span>Total</span><span>{brl(total)}</span></div>
          </div>
        </aside>
      </div>
    </StoreLayout>
  );
}
