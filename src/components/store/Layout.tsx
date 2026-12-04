import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ShoppingBag, Minus, Plus, Trash2, Instagram, MessageCircle, Menu, Search, UserRound, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import logo from "@/assets/style-multimarcas-logo-oficial.jpg.asset.json";
import { useCart } from "@/lib/cart";
import { brl, cartTotal } from "@/lib/format";
import { settingsQuery } from "@/lib/queries";
import { catalogCategories } from "@/lib/catalog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductImage } from "./ProductImage";
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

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
  const [desktopCategory, setDesktopCategory] = useState<string | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [query, setQuery] = useState("");
  const categoryNavRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();
  const count = items.reduce((sum, item) => sum + item.qty, 0);
  const primaryPhone = settings?.whatsapp || "62981728550";
  const secondaryPhone = settings?.whatsapp_secondary || "62982235537";
  const activeDesktopCategory = catalogCategories.find((category) => category.slug === desktopCategory);

  const updateCategoryScroll = useCallback(() => {
    const nav = categoryNavRef.current;
    if (!nav) return;
    setCanScrollLeft(nav.scrollLeft > 4);
    setCanScrollRight(nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const nav = categoryNavRef.current;
    if (!nav) return;
    updateCategoryScroll();
    const observer = new ResizeObserver(updateCategoryScroll);
    observer.observe(nav);
    Array.from(nav.children).forEach((child) => observer.observe(child));
    window.addEventListener("resize", updateCategoryScroll);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateCategoryScroll);
    };
  }, [updateCategoryScroll]);

  const scrollCategories = (direction: -1 | 1) => {
    const nav = categoryNavRef.current;
    if (!nav) return;
    nav.scrollBy({ left: direction * Math.max(240, nav.clientWidth * 0.65), behavior: "smooth" });
  };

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
      <Input id={id} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="O que você procura?" className="h-10 rounded-full bg-card pl-9 pr-16 text-xs" />
      <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold uppercase text-primary">Buscar</button>
    </form>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur" onMouseLeave={() => setDesktopCategory(null)}>
        <div className="relative mx-auto grid max-w-[1440px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 px-3 py-2 md:gap-3 md:px-4">
          <div className="flex min-w-0 items-center gap-1">
            <button onClick={() => setMobileOpen(true)} className="rounded-full p-2 hover:bg-secondary md:hidden" aria-label="Abrir menu"><Menu className="h-6 w-6" /></button>
            <Link to="/" className="flex min-w-0 items-center" aria-label="Style Multimarcas — Início" onMouseEnter={() => setDesktopCategory(null)}>
              <img src={logo.url} alt="Style Multimarcas — Um novo estilo em cada passo" className="h-12 w-36 shrink-0 rounded object-contain md:h-12 md:w-36 lg:h-14 lg:w-44" />
            </Link>
          </div>

          <div className="hidden min-w-0 items-center gap-1 md:flex">
            <button type="button" onClick={() => scrollCategories(-1)} disabled={!canScrollLeft} className="shrink-0 rounded-full p-1.5 text-muted-foreground transition hover:bg-secondary hover:text-foreground disabled:cursor-default disabled:opacity-25" aria-label="Ver categorias anteriores" aria-controls="desktop-categories">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <nav id="desktop-categories" ref={categoryNavRef} onScroll={updateCategoryScroll} className="flex min-w-0 flex-1 items-center gap-4 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:gap-5" aria-label="Categorias principais">
              <Link to="/" activeOptions={{ exact: true }} activeProps={{ className: "text-primary" }} onMouseEnter={() => setDesktopCategory(null)} className="shrink-0 py-4 text-[11px] font-semibold uppercase hover:text-primary">Início</Link>
              <Link to="/produtos" activeProps={{ className: "text-primary" }} onMouseEnter={() => setDesktopCategory(null)} className="shrink-0 py-4 text-[11px] font-semibold uppercase hover:text-primary">Todos os produtos</Link>
              <Link to="/promocoes" activeProps={{ className: "text-primary" }} onMouseEnter={() => setDesktopCategory(null)} className="shrink-0 py-4 text-[11px] font-semibold uppercase text-primary">Promoções</Link>
              {catalogCategories.map((category) => (
                <div key={category.slug} className="shrink-0" onMouseEnter={() => setDesktopCategory(category.children ? category.slug : null)} onFocus={() => setDesktopCategory(category.children ? category.slug : null)}>
                  <Link to="/categoria/$category" params={{ category: category.slug }} activeProps={{ className: "text-primary" }} onClick={() => setDesktopCategory(null)} className="flex items-center gap-1 py-4 text-[11px] font-semibold uppercase hover:text-primary">
                    {category.label}{category.children && <ChevronDown className={`h-3 w-3 transition ${desktopCategory === category.slug ? "rotate-180" : ""}`} />}
                  </Link>
                </div>
              ))}
            </nav>
            <button type="button" onClick={() => scrollCategories(1)} disabled={!canScrollRight} className="shrink-0 rounded-full p-1.5 text-muted-foreground transition hover:bg-secondary hover:text-foreground disabled:cursor-default disabled:opacity-25" aria-label="Ver mais categorias" aria-controls="desktop-categories">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center justify-end gap-1">
            <div className="hidden md:block md:w-36 lg:w-48 xl:w-60">{searchForm("desktop-search")}</div>
            <button onClick={() => setSearchOpen((value) => !value)} className="rounded-full p-2 hover:bg-secondary md:hidden" aria-label="Abrir busca" aria-expanded={searchOpen}><Search className="h-5 w-5" /></button>
            <Link to="/admin" className="hidden rounded-full p-2 hover:bg-secondary sm:block" aria-label="Minha conta"><UserRound className="h-5 w-5" /></Link>
            <button onClick={() => setOpen(true)} className="relative shrink-0 rounded-full p-2 hover:bg-secondary" aria-label="Abrir carrinho">
              <ShoppingBag className="h-6 w-6" />
              {count > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-bold text-primary-foreground">{count}</span>}
            </button>
          </div>

          {activeDesktopCategory?.children && (
            <div className="absolute left-1/2 top-full z-50 hidden -translate-x-1/2 pt-1 md:block" onMouseEnter={() => setDesktopCategory(activeDesktopCategory.slug)}>
              <div className={`max-h-[70vh] overflow-y-auto rounded-lg border border-border bg-popover p-3 shadow-2xl ${activeDesktopCategory.slug === "tenis" ? "grid w-[540px] grid-cols-2 gap-4" : "w-64"}`}>
                {activeDesktopCategory.children.map((entry) => (
                  <div key={entry.slug}>
                    <Link to="/categoria/$category/$subcategory" params={{ category: activeDesktopCategory.slug, subcategory: entry.slug }} onClick={() => setDesktopCategory(null)} className="block rounded px-3 py-2 text-xs font-bold uppercase hover:bg-secondary hover:text-primary">{entry.label}</Link>
                    {entry.children && <div className="mt-1">{entry.children.map((child) => (
                      <Link key={child.slug} to="/categoria/$category/$subcategory" params={{ category: activeDesktopCategory.slug, subcategory: child.slug }} onClick={() => setDesktopCategory(null)} className="block rounded px-3 py-1.5 text-xs text-muted-foreground hover:bg-secondary hover:text-primary">{child.label}</Link>
                    ))}</div>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        {searchOpen && <div className="border-t border-border px-4 py-3 md:hidden">{searchForm("mobile-search")}</div>}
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

      <a href={phoneUrl(primaryPhone, "62981728550")} target="_blank" rel="noreferrer" className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-whatsapp-foreground shadow-xl transition hover:scale-105" aria-label="Falar com a Style Multimarcas no WhatsApp (62) 98172-8550">
        <svg viewBox="0 0 24 24" className="h-8 w-8" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" /></svg>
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
