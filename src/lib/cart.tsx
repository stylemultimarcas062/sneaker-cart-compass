import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { syncCart } from "./store.functions";
import type { CartItem } from "./format";

type Ctx = {
  items: CartItem[]; sessionId: string; open: boolean; setOpen: (o: boolean) => void;
  add: (i: CartItem) => void; setQty: (productId: string, size: string, qty: number) => void; clear: () => void;
  saveContact: (c: { customer_name?: string; email?: string; phone?: string }) => void;
};
const CartCtx = createContext<Ctx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [sessionId, setSessionId] = useState("");
  const [open, setOpen] = useState(false);
  const loaded = useRef(false);
  const sync = useServerFn(syncCart);

  useEffect(() => {
    let sid = localStorage.getItem("sm_session");
    if (!sid) { sid = crypto.randomUUID(); localStorage.setItem("sm_session", sid); }
    setSessionId(sid);
    try { setItems(JSON.parse(localStorage.getItem("sm_cart") ?? "[]") as CartItem[]); } catch { /* ignore */ }
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current || !sessionId) return;
    localStorage.setItem("sm_cart", JSON.stringify(items));
    const t = setTimeout(() => {
      sync({ data: { sessionId, items: items.map((i) => ({ productId: i.productId, size: i.size, qty: i.qty })) } }).catch(() => {});
    }, 600);
    return () => clearTimeout(t);
  }, [items, sessionId, sync]);

  const value: Ctx = {
    items, sessionId, open, setOpen,
    add: (i) => setItems((prev) => {
      const ex = prev.find((p) => p.productId === i.productId && p.size === i.size);
      return ex ? prev.map((p) => (p === ex ? { ...p, qty: p.qty + i.qty } : p)) : [...prev, i];
    }),
    setQty: (productId, size, qty) => setItems((prev) => qty <= 0 ? prev.filter((p) => !(p.productId === productId && p.size === size)) : prev.map((p) => p.productId === productId && p.size === size ? { ...p, qty } : p)),
    clear: () => { setItems([]); const sid = crypto.randomUUID(); localStorage.setItem("sm_session", sid); setSessionId(sid); },
    saveContact: (c) => { if (sessionId) sync({ data: { sessionId, items: items.map((i) => ({ productId: i.productId, size: i.size, qty: i.qty })), ...c } }).catch(() => {}); },
  };
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}
export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart outside provider");
  return c;
}
