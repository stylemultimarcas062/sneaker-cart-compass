import type { CartItem } from "@/lib/format";
import { brl } from "@/lib/format";
export const fmtDate = (d: string) => new Date(d).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
export const waLink = (phone: string | null, msg: string) => {
  const n = (phone ?? "").replace(/\D/g, "");
  if (!n) return null;
  return `https://wa.me/${n.length <= 11 ? "55" + n : n}?text=${encodeURIComponent(msg)}`;
};
export function ItemsList({ items }: { items: unknown }) {
  const list = (Array.isArray(items) ? items : []) as CartItem[];
  return (
    <ul className="space-y-1 text-sm">
      {list.map((i, k) => <li key={k}>{i.qty}x {i.name} (tam. {i.size}) — {brl(i.price_cents * i.qty)}</li>)}
    </ul>
  );
}
