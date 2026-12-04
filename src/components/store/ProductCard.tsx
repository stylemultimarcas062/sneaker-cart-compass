import { Link } from "@tanstack/react-router";
import { brl } from "@/lib/format";
import { ProductImage } from "./ProductImage";

type P = { slug: string; name: string; price_cents: number; compare_cents: number | null; image_url: string };
export function ProductCard({ p, eager }: { p: P; eager?: boolean }) {
  const off = p.compare_cents && p.compare_cents > p.price_cents ? Math.round((1 - p.price_cents / p.compare_cents) * 100) : 0;
  return (
    <Link to="/produto/$slug" params={{ slug: p.slug }} className="group block">
      <div className="relative aspect-square overflow-hidden rounded-lg border border-border transition group-hover:border-primary">
        <ProductImage src={p.image_url} alt={p.name} {...(eager ? { eager } : {})} />
        {off > 0 && <span className="absolute left-2 top-2 rounded bg-primary px-2 py-1 text-xs font-bold text-primary-foreground">-{off}%</span>}
      </div>
      <h3 className="mt-3 line-clamp-2 text-xs font-medium uppercase opacity-90 sm:text-sm">{p.name}</h3>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="text-base font-bold sm:text-lg">{brl(p.price_cents)}</span>
        {p.compare_cents && <span className="text-xs text-muted-foreground line-through sm:text-sm">{brl(p.compare_cents)}</span>}
      </div>
      <p className="text-xs text-muted-foreground">6x de {brl(Math.round(p.price_cents / 6))} sem juros</p>
      <p className="text-xs text-accent">{brl(Math.round(p.price_cents * 0.95))} no Pix</p>
    </Link>
  );
}
