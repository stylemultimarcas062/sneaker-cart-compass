import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ShoppingBag, Minus, Plus, Trash2, Instagram, MessageCircle } from "lucide-react";
import logo from "@/assets/style-multimarcas-logo.jpg.asset.json";
import { useCart } from "@/lib/cart";
import { brl, cartTotal } from "@/lib/format";
import { settingsQuery } from "@/lib/queries";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ProductImage } from "./ProductImage";
import type { ReactNode } from "react";

export function StoreLayout({ children }: { children: ReactNode }) {
  const { items, open, setOpen, setQty } = useCart();
  const { data: settings } = useQuery(settingsQuery);
  const count = items.reduce((s, i) => s + i.qty, 0);
  const waRaw = settings?.whatsapp?.replace(/\D/g, "") ?? ""; const wa = waRaw && waRaw.length <= 11 ? "55" + waRaw : waRaw;
  return (
    <div className="flex min-h-screen flex-col">
      <div className="bg-primary px-4 py-2 text-center text-xs font-semibold text-primary-foreground sm:text-sm">
        {settings?.announcement ?? "Frete grátis acima de R$ 299 • Parcele em até 6x sem juros"}
      </div>
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto grid max-w-7xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 px-4 py-3">
          <Link to="/" className="flex items-center gap-3">
            <img src={logo.url} alt="Style Multimarcas" className="h-10 w-10 rounded object-cover object-top md:h-12 md:w-12" />
            <span className="hidden font-display text-2xl leading-none sm:block">STYLE <span className="text-primary">MULTIMARCAS</span></span>
          </Link>
          <nav className="hidden justify-center gap-6 text-sm font-medium md:flex">
            <Link to="/" className="hover:text-primary">Início</Link>
            <Link to="/tenis" className="hover:text-primary">Tênis</Link>
            <Link to="/carrinho" className="hover:text-primary">Carrinho</Link>
          </nav>
          <button onClick={() => setOpen(true)} className="relative col-start-3 rounded-full p-2 hover:bg-secondary" aria-label="Abrir carrinho">
            <ShoppingBag className="h-6 w-6" />
            {count > 0 && <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{count}</span>}
          </button>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="mt-16 border-t border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-3">
          <div>
            <img src={logo.url} alt="Style Multimarcas" className="h-24 w-24 rounded object-cover object-top" />
            <p className="mt-3 text-sm text-muted-foreground">Um novo estilo em cada passo. Desde 2022.</p>
          </div>
          <div className="text-sm">
            <h3 className="mb-3 font-display text-xl text-primary">Atendimento</h3>
            {wa ? <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-primary"><MessageCircle className="h-4 w-4" /> (62) 98172-8550</a> : <p className="text-muted-foreground">Seg a sáb, 9h às 18h</p>}
            <a href="https://instagram.com/style_multimarcas062" target="_blank" rel="noreferrer" className="mt-2 flex items-center gap-2 text-muted-foreground hover:text-primary"><Instagram className="h-4 w-4" /> @style_multimarcas062</a>
          </div>
          <div className="text-sm text-muted-foreground">
            <h3 className="mb-3 font-display text-xl text-primary">Pagamento</h3>
            <p>Pix, cartão de crédito em até 6x e boleto.</p>
            <p className="mt-2">Troca grátis em até 7 dias.</p>
          </div>
        </div>
        <p className="border-t border-border py-4 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} Style Multimarcas</p>
      </footer>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="flex w-full flex-col sm:max-w-md">
          <SheetHeader><SheetTitle className="font-display text-2xl">Seu carrinho</SheetTitle></SheetHeader>
          <div className="flex-1 space-y-4 overflow-y-auto px-4">
            {items.length === 0 && <p className="text-sm text-muted-foreground">Seu carrinho está vazio.</p>}
            {items.map((i) => (
              <div key={i.productId + i.size} className="grid grid-cols-[64px_minmax(0,1fr)_auto] gap-3">
                <div className="h-16 w-16 overflow-hidden rounded"><ProductImage src={i.image_url} alt={i.name} /></div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{i.name}</p>
                  <p className="text-xs text-muted-foreground">Tam. {i.size}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <button onClick={() => setQty(i.productId, i.size, i.qty - 1)} className="rounded border border-border p-1" aria-label="Diminuir"><Minus className="h-3 w-3" /></button>
                    <span className="text-sm">{i.qty}</span>
                    <button onClick={() => setQty(i.productId, i.size, i.qty + 1)} className="rounded border border-border p-1" aria-label="Aumentar"><Plus className="h-3 w-3" /></button>
                  </div>
                </div>
                <div className="flex flex-col items-end justify-between">
                  <span className="text-sm font-semibold">{brl(i.price_cents * i.qty)}</span>
                  <button onClick={() => setQty(i.productId, i.size, 0)} aria-label="Remover"><Trash2 className="h-4 w-4 text-muted-foreground" /></button>
                </div>
              </div>
            ))}
          </div>
          {items.length > 0 && (
            <div className="space-y-3 border-t border-border p-4">
              <div className="flex justify-between font-semibold"><span>Total</span><span>{brl(cartTotal(items))}</span></div>
              <Button asChild className="w-full" size="lg" onClick={() => setOpen(false)}><Link to="/checkout">Finalizar compra</Link></Button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
