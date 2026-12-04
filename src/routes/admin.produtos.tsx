import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { brl } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ProductImage } from "@/components/store/ProductImage";

export const Route = createFileRoute("/admin/produtos")({ component: Products });
type P = Tables<"products">;
type Form = { id?: string; name: string; description: string; price: string; compare: string; image_url: string; sizes: string; active: boolean; sort: string };
const toForm = (p?: P): Form => p
  ? { id: p.id, name: p.name, description: p.description, price: (p.price_cents / 100).toFixed(2).replace(".", ","), compare: p.compare_cents ? (p.compare_cents / 100).toFixed(2).replace(".", ",") : "", image_url: p.image_url, sizes: p.sizes.join(", "), active: p.active, sort: String(p.sort) }
  : { name: "", description: "", price: "", compare: "", image_url: "", sizes: "34, 35, 36, 37, 38, 39, 40, 41, 42, 43", active: true, sort: "0" };
const cents = (v: string) => Math.round(parseFloat(v.replace(/\./g, "").replace(",", ".")) * 100);
const slugify = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function Products() {
  const qc = useQueryClient();
  const [form, setForm] = useState<Form | null>(null);
  const { data = [] } = useQuery({ queryKey: ["admin", "products"], queryFn: async () => (await supabase.from("products").select("*").order("sort")).data ?? [] });
  const refresh = () => { qc.invalidateQueries({ queryKey: ["admin"] }); qc.invalidateQueries({ queryKey: ["products"] }); qc.invalidateQueries({ queryKey: ["product"] }); };
  const save = useMutation({
    mutationFn: async (f: Form) => {
      const price = cents(f.price);
      if (!f.name.trim() || !Number.isFinite(price)) throw new Error("Preencha nome e preço");
      const compare = f.compare ? cents(f.compare) : null;
      const row = { name: f.name.trim(), description: f.description, price_cents: price, compare_cents: compare && Number.isFinite(compare) ? compare : null, image_url: f.image_url.trim(), sizes: f.sizes.split(",").map((s) => s.trim()).filter(Boolean), active: f.active, sort: parseInt(f.sort) || 0 };
      const { error } = f.id
        ? await supabase.from("products").update(row).eq("id", f.id)
        : await supabase.from("products").insert({ ...row, slug: `${slugify(f.name)}-${Date.now().toString(36)}` });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Produto salvo"); setForm(null); refresh(); },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Erro ao salvar"),
  });
  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("products").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { toast.success("Produto excluído"); refresh(); },
  });
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="font-display text-4xl">Produtos</h1><Button onClick={() => setForm(toForm())}><Plus className="h-4 w-4" /> Novo produto</Button></div>
      <div className="divide-y divide-border rounded-lg border border-border bg-card">
        {data.map((p) => (
          <div key={p.id} className="grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-3 p-3">
            <div className="h-14 w-14 overflow-hidden rounded"><ProductImage src={p.image_url} alt={p.name} /></div>
            <div className="min-w-0"><p className="truncate font-medium">{p.name}</p><p className="text-sm text-muted-foreground">{brl(p.price_cents)}{p.compare_cents ? ` (de ${brl(p.compare_cents)})` : ""} {!p.active && "• oculto"}</p></div>
            <div className="flex gap-1">
              <Button size="icon" variant="ghost" onClick={() => setForm(toForm(p))} aria-label="Editar"><Pencil className="h-4 w-4" /></Button>
              <Button size="icon" variant="ghost" onClick={() => { if (confirm(`Excluir ${p.name}?`)) del.mutate(p.id); }} aria-label="Excluir"><Trash2 className="h-4 w-4" /></Button>
            </div>
          </div>
        ))}
      </div>
      <Dialog open={!!form} onOpenChange={(o) => !o && setForm(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{form?.id ? "Editar produto" : "Novo produto"}</DialogTitle></DialogHeader>
          {form && (
            <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); save.mutate(form); }}>
              <div><Label htmlFor="pn">Nome</Label><Input id="pn" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label htmlFor="pp">Preço (R$)</Label><Input id="pp" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="199,90" required /></div>
                <div><Label htmlFor="pc">Preço "de" (R$)</Label><Input id="pc" value={form.compare} onChange={(e) => setForm({ ...form, compare: e.target.value })} placeholder="280,00" /></div>
              </div>
              <div><Label htmlFor="pi">Link da foto</Label><Input id="pi" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." /></div>
              <div><Label htmlFor="ps">Tamanhos (separados por vírgula)</Label><Input id="ps" value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} /></div>
              <div><Label htmlFor="pd">Descrição</Label><Textarea id="pd" rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <div className="grid grid-cols-2 items-end gap-3">
                <div><Label htmlFor="po">Ordem</Label><Input id="po" type="number" value={form.sort} onChange={(e) => setForm({ ...form, sort: e.target.value })} /></div>
                <label className="flex items-center gap-2 pb-2 text-sm"><Switch checked={form.active} onCheckedChange={(v) => setForm({ ...form, active: v })} /> Visível na loja</label>
              </div>
              <Button className="w-full" disabled={save.isPending}>Salvar</Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
