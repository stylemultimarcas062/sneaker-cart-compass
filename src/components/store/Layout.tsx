import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ShoppingBag, Minus, Plus, Trash2, Instagram, MessageCircle, Menu, Search, UserRound, ChevronDown, ChevronRight } from "lucide-react";
import logo from "@/assets/style-multimarcas-logo-oficial.jpg.asset.json";
import { useCart } from "@/lib/cart";
import { brl, cartTotal } from "@/lib/format";
import { settingsQuery } from "@/lib/queries";
import { catalogCategories } from "@/lib/catalog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductImage } from "./ProductImage";
import { useState, type FormEvent, type ReactNode } from "react";

function phoneUrl(value: string, fallback: string) {
  const raw = (value || fallback).replace(/\D/g, "");
  return `https://wa.me/${raw.length <= 11 ? `55${raw}` : raw}`;
}

export function StoreLayout({ children }: { children: ReactNode }) {
  const { items, open, setOpen, setQty } = useCart();
  const { data: settings } = useQuery(settingsQuery);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [openCategory, setOpenCategory] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const count = items.reduce((sum, item) => sum + item.qty, 0);
  const primaryPhone = settings?.whatsapp || "62981728550";
  const secondaryPhone = settings?.whatsapp_secondary || "62982235537";

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    if (!query.trim()) return;
    setSearchOpen(false);
    setMobileOpen(false);
    void navigate({ to: "/busca", search: { q: query.trim() } });
  };

  const searchForm = (id: string) => (
    <form onSubmit={submitSearch} className="relative w-full" role="search">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input id={id} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="O que você procura?" className="h-10 bg-card pl-9 pr-20" />
      <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold uppercase text-primary">Buscar</button>
    </form>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto grid max-w-[1440px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 md:grid-cols-[auto_minmax(280px,520px)_auto] md:justify-between md:gap-8">
          <div className="flex min-w-0 items-center gap-2">
            <button onClick={() => setMobileOpen(true)} className="rounded-full p-2 hover:bg-secondary md:hidden" aria-label="Abrir menu"><Menu className="h-6 w-6" /></button>
            <Link to="/" className="flex min-w-0 items-center gap-3" aria-label="Style Multimarcas — Início">
              <img src={logo.url} alt="Style Multimarcas — Um novo estilo em cada passo" className="h-12 w-36 shrink-0 rounded object-contain md:h-14 md:w-44" />
            </Link>
          </div>
          <div className="hidden md:block">{searchForm("desktop-search")}</div>
          <div className="flex items-center justify-end gap-1">
            <button onClick={() => setSearchOpen((value) => !value)} className="rounded-full p-2 hover:bg-secondary md:hidden" aria-label="Abrir busca" aria-expanded={searchOpen}><Search className="h-5 w-5" /></button>
            <Link to="/admin" className="hidden rounded-full p-2 hover:bg-secondary sm:block" aria-label="Minha conta"><UserRound className="h-5 w-5" /></Link>
            <button onClick={() => setOpen(true)} className="relative rounded-full p-2 hover:bg-secondary" aria-label="Abrir carrinho">
              <ShoppingBag className="h-6 w-6" />
              {count > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-bold text-primary-foreground">{count}</span>}
            </button>
          </div>
        </div>
        {searchOpen && <div className="border-t border-border px-4 py-3 md:hidden">{searchForm("mobile-search")}</div>}

        <nav className="mx-auto hidden max-w-[1440px] items-center justify-center gap-5 overflow-x-auto px-4 md:flex xl:gap-7" aria-label="Categorias principais">
          <Link to="/" activeOptions={{ exact: true }} activeProps={{ className: "text-primary" }} className="shrink-0 py-3 text-xs font-semibold uppercase hover:text-primary">Início</Link>
          <Link to="/produtos" activeProps={{ className: "text-primary" }} className="shrink-0 py-3 text-xs font-semibold uppercase hover:text-primary">Todos os produtos</Link>
          <Link to="/promocoes" activeProps={{ className: "text-primary" }} className="shrink-0 py-3 text-xs font-semibold uppercase text-primary">Promoções</Link>
          {catalogCategories.map((category) => (
            <div key={category.slug} className="group relative shrink-0">
              <Link to="/categoria/$category" params={{ category: category.slug }} activeProps={{ className: "text-primary" }} className="flex items-center gap-1 py-3 text-xs font-semibold uppercase hover:text-primary">
                {category.label}{category.children && <ChevronDown className="h-3 w-3 transition group-hover:rotate-180" />}
              </Link>
              {category.children && (
                <div className="invisible absolute left-0 top-full z-50 translate-y-1 pt-1 opacity-0 transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                  <div className={`max-h-[70vh] overflow-y-auto rounded-lg border border-border bg-popover p-3 shadow-2xl ${category.slug === "tenis" ? "grid w-[540px] grid-cols-2 gap-4" : "w-64"}`}>
                    {category.children.map((entry) => (
                      <div key={entry.slug}>
                        <Link to="/categoria/$category/$subcategory" params={{ category: category.slug, subcategory: entry.slug }} className="block rounded px-3 py-2 text-xs font-bold uppercase hover:bg-secondary hover:text-primary">{entry.label}</Link>
                        {entry.children && <div className="mt-1">{entry.children.map((child) => (
                          <Link key={child.slug} to="/categoria/$category/$subcategory" params={{ category: category.slug, subcategory: child.slug }} className="block rounded px-3 py-1.5 text-xs text-muted-foreground hover:bg-secondary hover:text-primary">{child.label}</Link>
                        ))}</div>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </nav>
      </header>

      <div className="bg-primary px-4 py-2 text-center text-xs font-bold text-primary-foreground sm:text-sm">
        {settings?.announcement ?? "Frete grátis acima de R$ 299 • Parcele em até 6x sem juros"}
      </div>

      <main className="flex-1">{children}</main>

      <footer className="mt-16 border-t border-border bg-card">
        <div className="mx-auto grid max-w-[1440px] gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <img src={logo.url} alt="Style Multimarcas" className="h-auto w-64 max-w-full rounded object-contain" />
            <p className="mt-3 text-sm text-muted-foreground">Um novo estilo em cada passo. Desde 2022.</p>
            <a href="https://instagram.com/style_multimarcas062" target="_blank" rel="noreferrer" className="mt-4 flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"><Instagram className="h-4 w-4" /> @style_multimarcas062</a>
          </div>
          <div className="text-sm">
            <h3 className="mb-3 font-display text-xl text-primary">Categorias</h3>
            <div className="grid grid-cols-2 gap-x-3 gap-y-2 lg:grid-cols-1">
              <Link to="/produtos" className="hover:text-primary">Todos os produtos</Link>
              <Link to="/promocoes" className="hover:text-primary">Promoções</Link>
              {catalogCategories.map((category) => <Link key={category.slug} to="/categoria/$category" params={{ category: category.slug }} className="hover:text-primary">{category.label}</Link>)}
            </div>
          </div>
          <div className="text-sm">
            <h3 className="mb-3 font-display text-xl text-primary">Atendimento</h3>
            <a href={phoneUrl(primaryPhone, "62981728550")} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-primary"><MessageCircle className="h-4 w-4 shrink-0" /> (62) 98172-8550</a>
            <a href={phoneUrl(secondaryPhone, "62982235537")} target="_blank" rel="noreferrer" className="mt-2 flex items-center gap-2 hover:text-primary"><MessageCircle className="h-4 w-4 shrink-0" /> (62) 98223-5537</a>
            <Link to="/guia-de-medidas" className="mt-4 block text-muted-foreground hover:text-primary">Guia de medidas</Link>
            <Link to="/trocas-e-devolucoes" className="mt-2 block text-muted-foreground hover:text-primary">Trocas e devoluções</Link>
          </div>
          <div className="text-sm text-muted-foreground">
            <h3 className="mb-3 font-display text-xl text-primary">Pagamento e entrega</h3>
            <p>Pix com 5% de desconto, cartão de crédito em até 6x e boleto.</p>
            <p className="mt-2">Envios para todo o Brasil.</p>
            <p className="mt-2">Troca grátis em até 7 dias.</p>
          </div>
        </div>
        <p className="border-t border-border py-4 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} Style Multimarcas. Todos os direitos reservados.</p>
      </footer>

      <a href={phoneUrl(primaryPhone, "62981728550")} target="_blank" rel="noreferrer" className="fixed bottom-5 right-5 z-50 flex h-14 items-center gap-2 rounded-full bg-primary px-4 font-bold text-primary-foreground shadow-xl transition hover:scale-105" aria-label="Falar com a Style Multimarcas no WhatsApp (62) 98172-8550">
        <MessageCircle className="h-7 w-7" /><span className="hidden sm:inline">WhatsApp</span>
      </a>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[92vw] max-w-sm overflow-y-auto p-0">
          <SheetHeader className="border-b border-border p-4"><SheetTitle className="flex items-center gap-3"><img src={logo.url} alt="" className="h-10 w-28 rounded object-contain" /><span className="font-display text-2xl">Menu</span></SheetTitle></SheetHeader>
          <nav className="p-4" aria-label="Menu para celular">
            <Link to="/" onClick={() => setMobileOpen(false)} className="block border-b border-border py-3 text-sm font-semibold uppercase">Início</Link>
            <Link to="/produtos" onClick={() => setMobileOpen(false)} className="block border-b border-border py-3 text-sm font-semibold uppercase">Todos os produtos</Link>
            <Link to="/promocoes" onClick={() => setMobileOpen(false)} className="block border-b border-border py-3 text-sm font-semibold uppercase text-primary">Promoções</Link>
            {catalogCategories.map((category) => (
              <div key={category.slug} className="border-b border-border">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center">
                  <Link to="/categoria/$category" params={{ category: category.slug }} onClick={() => setMobileOpen(false)} className="py-3 text-sm font-semibold uppercase">{category.label}</Link>
                  {category.children && <button onClick={() => setOpenCategory(openCategory === category.slug ? null : category.slug)} className="p-3" aria-label={`Abrir subcategorias de ${category.label}`} aria-expanded={openCategory === category.slug}><ChevronDown className={`h-4 w-4 transition ${openCategory === category.slug ? "rotate-180" : ""}`} /></button>}
                </div>
                {category.children && openCategory === category.slug && (
                  <div className="pb-3 pl-3">
                    {category.children.map((entry) => (
                      <div key={entry.slug}>
                        <Link to="/categoria/$category/$subcategory" params={{ category: category.slug, subcategory: entry.slug }} onClick={() => setMobileOpen(false)} className="flex items-center gap-1 py-2 text-xs font-bold uppercase text-primary"><ChevronRight className="h-3 w-3" />{entry.label}</Link>
                        {entry.children && <div className="pl-4">{entry.children.map((child) => (
                          <Link key={child.slug} to="/categoria/$category/$subcategory" params={{ category: category.slug, subcategory: child.slug }} onClick={() => setMobileOpen(false)} className="block py-2 text-xs text-muted-foreground">{child.label}</Link>
                        ))}</div>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>
        </SheetContent>
      </Sheet>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="flex w-full flex-col sm:max-w-md">
          <SheetHeader><SheetTitle className="font-display text-2xl">Seu carrinho</SheetTitle></SheetHeader>
          <div className="flex-1 space-y-4 overflow-y-auto px-4">
            {items.length === 0 && <p className="text-sm text-muted-foreground">Seu carrinho está vazio.</p>}
            {items.map((item) => (
              <div key={item.productId + item.size} className="grid grid-cols-[64px_minmax(0,1fr)_auto] gap-3">
                <div className="h-16 w-16 overflow-hidden rounded"><ProductImage src={item.image_url} alt={item.name} /></div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{item.name}</p><p className="text-xs text-muted-foreground">Tam. {item.size}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <button onClick={() => setQty(item.productId, item.size, item.qty - 1)} className="rounded border border-border p-1" aria-label="Diminuir"><Minus className="h-3 w-3" /></button>
                    <span className="text-sm">{item.qty}</span>
                    <button onClick={() => setQty(item.productId, item.size, item.qty + 1)} className="rounded border border-border p-1" aria-label="Aumentar"><Plus className="h-3 w-3" /></button>
                  </div>
                </div>
                <div className="flex flex-col items-end justify-between"><span className="text-sm font-semibold">{brl(item.price_cents * item.qty)}</span><button onClick={() => setQty(item.productId, item.size, 0)} aria-label="Remover"><Trash2 className="h-4 w-4 text-muted-foreground" /></button></div>
              </div>
            ))}
          </div>
          {items.length > 0 && <div className="space-y-3 border-t border-border p-4"><div className="flex justify-between font-semibold"><span>Total</span><span>{brl(cartTotal(items))}</span></div><Button asChild className="w-full" size="lg" onClick={() => setOpen(false)}><Link to="/checkout">Finalizar compra</Link></Button></div>}
        </SheetContent>
      </Sheet>
    </div>
  );
}
