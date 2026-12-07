import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, CheckCircle2, CreditCard, Loader2, Lock, MessageCircle, Minus, Plus, QrCode, RefreshCw, ShieldCheck, ShoppingBag, Trash2, Truck } from "lucide-react";
import { StoreLayout } from "@/components/store/Layout";
import { ProductImage } from "@/components/store/ProductImage";
import { ShippingOptions } from "@/components/store/ShippingOptions";
import { CheckoutTimer, useCheckoutTimer } from "@/components/store/CheckoutTimer";
import { OrderBump } from "@/components/store/OrderBump";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCart } from "@/lib/cart";
import { brl, cartTotal, orderTotal } from "@/lib/format";
import { placeOrder } from "@/lib/store.functions";
import { getShippingQuotes } from "@/lib/shipping.functions";
import { FREE_SHIPPING_CENTS, totalWithShipping } from "@/lib/shipping";
import { track } from "@/lib/tracking";
import { settingsQuery } from "@/lib/queries";
import { MAX_INSTALLMENTS, installmentValue, isValidCep, isValidPhone, maskCep, maskPhone, onlyDigits, type PaymentMethod } from "@/lib/checkout";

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

const empty = { customer_name: "", email: "", phone: "", cep: "", street: "", number: "", complement: "", district: "", city: "", state: "" };
type Field = keyof typeof empty;

function waLink(raw: string, text: string) {
  const d = onlyDigits(raw) || "62981728550";
  return `https://wa.me/${d.length <= 11 ? `55${d}` : d}?text=${encodeURIComponent(text)}`;
}

function Step({ n, title, ok, step }: { n: number; title: string; ok: boolean; step: number }) {
  return (
    <h2 className="flex items-center gap-3 font-semibold">
      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm ${ok ? "bg-primary text-primary-foreground" : step === n ? "border-2 border-primary text-primary" : "border border-border text-muted-foreground"}`}>{ok ? <Check className="h-4 w-4" /> : n}</span>{title}
    </h2>
  );
}
function FieldBox({ id, label, children, hint, error }: { id: string; label: string; children: React.ReactNode; hint?: React.ReactNode; error?: string | undefined }) {
  return <div className="min-w-0"><Label htmlFor={id}>{label}</Label>{children}{error ? <p className="mt-1 text-xs text-destructive">{error}</p> : hint}</div>;
}

function Checkout() {
  const { items, sessionId, clear, saveContact, setQty } = useCart();
  const { data: settings } = useQuery(settingsQuery);
  const [f, setF] = useState(empty);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [cepState, setCepState] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [method, setMethod] = useState<PaymentMethod>("pix");
  const [done, setDone] = useState<{ number: number; total_cents: number; method: string } | null>(null);
  const timer = useCheckoutTimer();
  const place = useServerFn(placeOrder);
  const getQuotes = useServerFn(getShippingQuotes);
  const quoteItems = items.map(({ productId, size, qty }) => ({ productId, size, qty }));
  const shippingKey = JSON.stringify([onlyDigits(f.cep), quoteItems]);
  const [shippingChoice, setShippingChoice] = useState<{ key: string; id: number } | null>(null);
  const shippingQuery = useQuery({ queryKey: ["shipping", shippingKey],
    queryFn: () => getQuotes({ data: { cep: onlyDigits(f.cep), items: quoteItems } }),
    enabled: isValidCep(f.cep) && items.length > 0, staleTime: 60000, retry: false, refetchOnWindowFocus: false });
  const selectedShipping = shippingChoice?.key === shippingKey ? shippingQuery.data?.options.find((o) => o.id === shippingChoice.id) : undefined;
  const shippingError = shippingQuery.data?.error ?? (shippingQuery.isError ? "Não foi possível calcular o frete. Tente novamente." : null);
  const shippingBlocked = isValidCep(f.cep) && (shippingQuery.isFetching || shippingQuery.isError || !shippingQuery.data || (shippingQuery.data.enabled && !selectedShipping));
  const subtotal = cartTotal(items);
  const total = totalWithShipping(subtotal, method, selectedShipping?.price_cents ?? 0);
  const count = items.reduce((s, i) => s + i.qty, 0);
  const freeShipping = subtotal >= FREE_SHIPPING_CENTS;
  useEffect(() => { if (items.length) track("InitiateCheckout", subtotal); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const errors: Partial<Record<Field, string>> = {};
  if (f.customer_name.trim().split(/\s+/).length < 2) errors.customer_name = "Informe nome e sobrenome";
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) errors.email = "E-mail inválido";
  if (!isValidPhone(f.phone)) errors.phone = "WhatsApp com DDD";
  if (!isValidCep(f.cep)) errors.cep = "CEP com 8 dígitos";
  if (f.street.trim().length < 3) errors.street = "Informe a rua";
  if (!f.number.trim()) errors.number = "Nº";
  if (f.district.trim().length < 2) errors.district = "Informe o bairro";
  if (f.city.trim().length < 2) errors.city = "Informe a cidade";
  if (!/^[A-Za-z]{2}$/.test(f.state.trim())) errors.state = "UF";
  const contactOk = !errors.customer_name && !errors.email && !errors.phone;
  const addressOk = !errors.cep && !errors.street && !errors.number && !errors.district && !errors.city && !errors.state;
  const err = (k: Field) => (touched[k] ? errors[k] : undefined);

  const lookupCep = async (cep: string) => {
    const d = onlyDigits(cep);
    if (d.length !== 8) return;
    setCepState("loading");
    try {
      const r = await fetch(`https://viacep.com.br/ws/${d}/json/`);
      const j = (await r.json()) as { erro?: boolean; logradouro?: string; bairro?: string; localidade?: string; uf?: string };
      if (j.erro) { setCepState("error"); return; }
      setF((p) => ({ ...p, street: j.logradouro || p.street, district: j.bairro || p.district, city: j.localidade || p.city, state: j.uf || p.state }));
      setCepState("ok");
      setTimeout(() => document.getElementById("numero")?.focus(), 0);
    } catch { setCepState("error"); }
  };

  const m = useMutation({
    mutationFn: () => {
      const address = [`${f.street.trim()}, ${f.number.trim()}`, f.complement.trim(), f.district.trim()].filter(Boolean).join(" - ");
      return place({ data: { customer_name: f.customer_name, email: f.email, phone: f.phone, cep: maskCep(f.cep), address, city: f.city, state: f.state.toUpperCase(), sessionId, payment_method: method, items: quoteItems,
        ...(selectedShipping ? { shipping_service_id: selectedShipping.id, shipping_expected_cents: selectedShipping.price_cents } : {}) } });
    },
    onSuccess: (o) => { timer.finish(); track("Purchase", o.total_cents); setDone({ ...o, method }); clear(); window.scrollTo({ top: 0 }); },
    onError: (error) => { toast.error(error instanceof Error ? error.message : "Não foi possível finalizar. Tente novamente."); void shippingQuery.refetch(); },
  });

  const set = (k: Field, mask?: (v: string) => string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = mask ? mask(e.target.value) : e.target.value;
    setF((p) => ({ ...p, [k]: v }));
    if (k === "cep" && isValidCep(v)) void lookupCep(v);
  };
  const blur = (k: Field) => () => { setTouched((t) => ({ ...t, [k]: true })); if (k === "email" || k === "phone" || k === "customer_name") saveContact({ customer_name: f.customer_name, email: f.email, phone: f.phone }); };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (Object.keys(errors).length) {
      setTouched(Object.fromEntries(Object.keys(empty).map((k) => [k, true])));
      const first = Object.keys(errors)[0];
      const ids: Record<string, string> = { customer_name: "nome", email: "email", phone: "tel", cep: "cep", street: "rua", number: "numero", district: "bairro", city: "cidade", state: "uf" };
      document.getElementById(ids[first ?? ""] ?? "nome")?.focus();
      toast.error("Preencha os campos destacados.");
      return;
    }
    if (timer.expired) { toast.error("O tempo para pagamento acabou. Reinicie para continuar."); return; }
    if (shippingBlocked) { toast.error(shippingError ?? "Escolha uma opção de envio para continuar."); return; }
    m.mutate();
  };

  const primary = settings?.whatsapp || "62981728550";

  if (done) {
    const label = done.method === "pix" ? "Pix" : "cartão de crédito";
    return (
      <StoreLayout>
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <CheckCircle2 className="mx-auto h-16 w-16 text-primary" />
          <h1 className="mt-4 font-display text-4xl sm:text-5xl">Pedido #{done.number} recebido!</h1>
          <p className="mt-3 text-muted-foreground">Total de <strong className="text-foreground">{brl(done.total_cents)}</strong> no {label}. Envie a mensagem abaixo para receber o link de pagamento e agilizar o envio.</p>
          <Button asChild size="lg" className="mt-6 w-full bg-whatsapp text-whatsapp-foreground hover:bg-whatsapp/90">
            <a href={waLink(primary, `Olá! Acabei de fazer o pedido #${done.number} (${brl(done.total_cents)}) no ${label}. Pode me enviar o pagamento?`)} target="_blank" rel="noreferrer"><MessageCircle className="h-5 w-5" /> Finalizar pagamento no WhatsApp</a>
          </Button>
          <Button asChild variant="outline" className="mt-3 w-full"><Link to="/produtos">Continuar comprando</Link></Button>
        </div>
      </StoreLayout>
    );
  }

  if (!items.length) return (
    <StoreLayout><div className="py-24 text-center"><ShoppingBag className="mx-auto mb-3 h-12 w-12 text-muted-foreground" /><p className="mb-4">Seu carrinho está vazio.</p><Button asChild><Link to="/produtos">Ver produtos</Link></Button></div></StoreLayout>
  );

  const step = !contactOk ? 1 : !addressOk ? 2 : 3;
  const cls = (k: Field) => (err(k) ? "border-destructive focus-visible:ring-destructive" : "");

  const payOptions = [
    { v: "pix" as const, title: "Pix", desc: `${brl(totalWithShipping(subtotal, "pix", selectedShipping?.price_cents ?? 0))} • 5% de desconto nos produtos`, icon: QrCode, badge: "-5%" },
    { v: "cartao" as const, title: "Cartão de crédito", desc: `Até ${MAX_INSTALLMENTS}x de ${brl(installmentValue(subtotal + (selectedShipping?.price_cents ?? 0)))} sem juros`, icon: CreditCard },
  ];

  return (
    <StoreLayout>
      <div className="mx-auto max-w-6xl px-4 pb-28 pt-6 lg:pb-10">
        <div className="mb-6 flex items-center justify-between gap-3">
          <h1 className="font-display text-4xl sm:text-5xl">Finalizar <span className="text-primary">compra</span></h1>
          <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground"><Lock className="h-4 w-4 text-primary" /> Compra segura</span>
        </div>
        <div className="mb-6"><CheckoutTimer seconds={timer.seconds} expired={timer.expired} onRestart={timer.restart} /></div>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <form id="checkout-form" noValidate className="space-y-4" onSubmit={submit}>
            <section className="space-y-3 rounded-lg border border-border bg-card p-5">
              <Step step={step} n={1} title="Seus dados" ok={contactOk} />
              <FieldBox id="nome" label="Nome completo" error={err("customer_name")}><Input id="nome" autoComplete="name" className={cls("customer_name")} value={f.customer_name} onChange={set("customer_name")} onBlur={blur("customer_name")} /></FieldBox>
              <div className="grid gap-3 sm:grid-cols-2">
                <FieldBox id="email" label="E-mail" error={err("email")}><Input id="email" type="email" inputMode="email" autoComplete="email" className={cls("email")} value={f.email} onChange={set("email")} onBlur={blur("email")} /></FieldBox>
                <FieldBox id="tel" label="WhatsApp" error={err("phone")}><Input id="tel" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="(62) 90000-0000" className={cls("phone")} value={f.phone} onChange={set("phone", maskPhone)} onBlur={blur("phone")} /></FieldBox>
              </div>
            </section>

            <section className="space-y-3 rounded-lg border border-border bg-card p-5">
              <Step step={step} n={2} title="Entrega" ok={addressOk} />
              <div className="grid gap-3 sm:grid-cols-[180px_minmax(0,1fr)]">
                <FieldBox id="cep" label="CEP" error={err("cep")} hint={cepState === "loading" ? <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><Loader2 className="h-3 w-3 animate-spin" /> Buscando endereço...</p> : cepState === "error" ? <p className="mt-1 text-xs text-muted-foreground">CEP não encontrado, preencha manualmente.</p> : <a className="mt-1 block text-xs text-muted-foreground underline" href="https://buscacepinter.correios.com.br/" target="_blank" rel="noreferrer">Não sei meu CEP</a>}>
                  <Input id="cep" inputMode="numeric" autoComplete="postal-code" placeholder="00000-000" className={cls("cep")} value={f.cep} onChange={set("cep", maskCep)} onBlur={blur("cep")} />
                </FieldBox>
                <FieldBox id="rua" label="Rua / Avenida" error={err("street")}><Input id="rua" autoComplete="address-line1" className={cls("street")} value={f.street} onChange={set("street")} onBlur={blur("street")} /></FieldBox>
              </div>
              <div className="grid grid-cols-[100px_minmax(0,1fr)] gap-3 sm:grid-cols-[120px_minmax(0,1fr)_minmax(0,1fr)]">
                <FieldBox id="numero" label="Número" error={err("number")}><Input id="numero" inputMode="numeric" className={cls("number")} value={f.number} onChange={set("number")} onBlur={blur("number")} /></FieldBox>
                <FieldBox id="compl" label="Complemento (opcional)" error={err("complement")}><Input id="compl" autoComplete="address-line2" value={f.complement} onChange={set("complement")} /></FieldBox>
                <div className="col-span-2 sm:col-span-1"><FieldBox id="bairro" label="Bairro" error={err("district")}><Input id="bairro" className={cls("district")} value={f.district} onChange={set("district")} onBlur={blur("district")} /></FieldBox></div>
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)_90px] gap-3">
                <FieldBox id="cidade" label="Cidade" error={err("city")}><Input id="cidade" autoComplete="address-level2" className={cls("city")} value={f.city} onChange={set("city")} onBlur={blur("city")} /></FieldBox>
                <FieldBox id="uf" label="UF" error={err("state")}><Input id="uf" maxLength={2} autoComplete="address-level1" className={`uppercase ${cls("state")}`} value={f.state} onChange={set("state", (v) => v.replace(/[^a-zA-Z]/g, "").toUpperCase())} onBlur={blur("state")} /></FieldBox>
              </div>
              <ShippingOptions result={shippingQuery.data} loading={shippingQuery.isFetching} error={shippingError} validCep={isValidCep(f.cep)} selected={selectedShipping?.id ?? null} onSelect={(id) => setShippingChoice({ key: shippingKey, id })} onRefresh={() => { setShippingChoice(null); void shippingQuery.refetch(); }} />
            </section>

            <section className="space-y-3 rounded-lg border border-border bg-card p-5">
              <Step step={step} n={3} title="Pagamento" ok={false} />
              <div role="radiogroup" aria-label="Forma de pagamento" className="space-y-2">
                {payOptions.map(({ v, title, desc, icon: Icon, badge }) => (
                  <label key={v} className={`grid cursor-pointer grid-cols-[auto_auto_minmax(0,1fr)_auto] items-center gap-3 rounded-md border p-3 transition ${method === v ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}>
                    <input type="radio" name="pay" checked={method === v} onChange={() => setMethod(v)} className="accent-primary" />
                    <Icon className="h-5 w-5 text-primary" />
                    <span className="min-w-0"><span className="block font-medium">{title}</span><span className="block text-xs text-muted-foreground">{desc}</span></span>
                    {badge ? <span className="rounded bg-accent px-2 py-0.5 text-xs font-bold text-accent-foreground">{badge}</span> : <span />}
                  </label>
                ))}
              </div>
              <OrderBump />
              <p className="text-xs text-muted-foreground">Após confirmar, você recebe o pagamento pelo WhatsApp da loja.</p>
            </section>

            <Button type="submit" size="lg" className="hidden h-14 w-full text-base lg:flex" disabled={m.isPending}>{m.isPending ? <><Loader2 className="h-5 w-5 animate-spin" /> Enviando...</> : <><Lock className="h-4 w-4" /> Confirmar pedido • {brl(total)}</>}</Button>
          </form>

          <aside className="h-fit space-y-4 rounded-lg border border-border bg-card p-5 lg:sticky lg:top-24">
            <h2 className="font-semibold">Resumo ({count} {count === 1 ? "item" : "itens"})</h2>
            {items.map((i) => (
              <div key={i.productId + i.size} className="grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-3 text-sm">
                <div className="h-14 w-14 overflow-hidden rounded"><ProductImage src={i.image_url} alt={i.name} /></div>
                <div className="min-w-0">
                  <p className="truncate font-medium">{i.name}</p>
                  <p className="text-xs text-muted-foreground">Tam. {i.size}</p>
                  <div className="mt-1 flex items-center gap-1">
                    <button type="button" aria-label="Diminuir" className="flex h-6 w-6 items-center justify-center rounded border border-border" onClick={() => setQty(i.productId, i.size, i.qty - 1)}><Minus className="h-3 w-3" /></button>
                    <span className="w-6 text-center text-xs">{i.qty}</span>
                    <button type="button" aria-label="Aumentar" className="flex h-6 w-6 items-center justify-center rounded border border-border" onClick={() => setQty(i.productId, i.size, Math.min(20, i.qty + 1))}><Plus className="h-3 w-3" /></button>
                    <button type="button" aria-label={`Remover ${i.name}`} className="ml-1 text-muted-foreground hover:text-destructive" onClick={() => setQty(i.productId, i.size, 0)}><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
                <span className="font-medium">{brl(i.qty * i.price_cents)}</span>
              </div>
            ))}
            <div className="space-y-1.5 border-t border-border pt-3 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{brl(subtotal)}</span></div>
              <div className="flex justify-between gap-3"><span>Frete</span><span className={freeShipping ? "text-right font-medium text-primary" : "text-right text-muted-foreground"}>{selectedShipping ? selectedShipping.price_cents === 0 ? "Grátis" : brl(selectedShipping.price_cents) : shippingQuery.data?.enabled ? "Selecione o envio" : freeShipping ? "Grátis" : "Combinado no WhatsApp"}</span></div>
              {selectedShipping && <p className="text-right text-xs text-muted-foreground">{selectedShipping.company} • {selectedShipping.name}</p>}
              {method === "pix" && <div className="flex justify-between text-accent"><span>Desconto Pix (5%)</span><span>-{brl(subtotal - orderTotal(subtotal, "pix"))}</span></div>}
              <div className="flex justify-between pt-1 text-lg font-bold"><span>Total</span><span>{brl(total)}</span></div>
              {method === "cartao" && <p className="text-right text-xs text-muted-foreground">ou {MAX_INSTALLMENTS}x de {brl(installmentValue(total))} sem juros</p>}
            </div>
            {!freeShipping && (
              <div className="rounded-md bg-muted p-3 text-xs">
                <p>Faltam <strong>{brl(FREE_SHIPPING_CENTS - subtotal)}</strong> para frete grátis</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-background"><div className="h-full bg-primary" style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_CENTS) * 100)}%` }} /></div>
              </div>
            )}
            <ul className="grid grid-cols-3 gap-2 border-t border-border pt-3 text-center text-[11px] text-muted-foreground">
              <li><ShieldCheck className="mx-auto mb-1 h-5 w-5 text-primary" />Dados protegidos</li>
              <li><Truck className="mx-auto mb-1 h-5 w-5 text-primary" />Envio com rastreio</li>
              <li><RefreshCw className="mx-auto mb-1 h-5 w-5 text-primary" />Troca garantida</li>
            </ul>
          </aside>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 p-3 backdrop-blur lg:hidden">
        <Button type="submit" form="checkout-form" size="lg" className="h-13 w-full text-base" disabled={m.isPending}>{m.isPending ? <><Loader2 className="h-5 w-5 animate-spin" /> Enviando...</> : <><Lock className="h-4 w-4" /> Confirmar pedido • {brl(total)}</>}</Button>
      </div>
    </StoreLayout>
  );
}
