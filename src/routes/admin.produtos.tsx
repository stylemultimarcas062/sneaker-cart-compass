import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { brl } from "@/lib/format";
import { catalogCategories, categoryGroups, categoryModels, findCatalogEntry, getCategory } from "@/lib/catalog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ProductImage } from "@/components/store/ProductImage";
import { ProductPhotoUpload } from "@/components/store/ProductPhotoUpload";
import { shippingFields, shippingFormValues, shippingRowValues, type ShippingField } from "@/lib/shipping";

export const Route = createFileRoute("/admin/produtos")({
  head: () => ({ meta: [{ title: "Gerenciar produtos — Style Multimarcas" }, { name: "description", content: "Gerencie produtos, preços e embalagens da Style Multimarcas." }, { property: "og:title", content: "Gerenciar produtos — Style Multimarcas" }, { property: "og:description", content: "Catálogo e embalagens da loja." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: Products,
});
type P = Tables<"products">;
type Form = Record<ShippingField, string> & { id?: string; name: string; description: string; price: string; compare: string; image_url: string; sizes: string; active: boolean; sort: string; category: string; category_group: string; model: string };
const toForm = (p?: P): Form => p
  ? { ...shippingFormValues(p), id: p.id, name: p.name, description: p.description, price: (p.price_cents / 100).toFixed(2).replace(".", ","), compare: p.compare_cents ? (p.compare_cents / 100).toFixed(2).replace(".", ",") : "", image_url: p.image_url, sizes: p.sizes.join(", "), active: p.active, sort: String(p.sort), category: p.category, category_group: p.category_group, model: p.model }
  : { ...shippingFormValues(), name: "", description: "", price: "", compare: "", image_url: "", sizes: "34, 35, 36, 37, 38, 39, 40, 41, 42, 43", active: true, sort: "0", category: "tenis", category_group: "casuais", model: "" };
const cents = (v: string) => Math.round(parseFloat(v.replace(/\./g, "").replace(",", ".")) * 100);
const slugify = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const selectClass = "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm";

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
      const row = { ...shippingRowValues(f), name: f.name.trim(), description: f.description, price_cents: price, compare_cents: compare && Number.isFinite(compare) ? compare : null, image_url: f.image_url.trim(), sizes: f.sizes.split(",").map((s) => s.trim()).filter(Boolean), active: f.active, sort: parseInt(f.sort) || 0, category: f.category, category_group: f.category_group, model: f.model };
      const { error } = f.id ? await supabase.from("products").update(row).eq("id", f.id) : await supabase.from("products").insert({ ...row, slug: `${slugify(f.name)}-${Date.now().toString(36)}` });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Produto salvo"); setForm(null); refresh(); },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Erro ao salvar"),
  });
  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("products").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { toast.success("Produto excluído"); refresh(); },
  });
  const groups = form ? categoryGroups(form.category) : [];
  const models = form ? categoryModels(form.category, form.category_group) : [];
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3"><h1 className="font-display text-4xl">Produtos</h1><Button onClick={() => setForm(toForm())}><Plus className="h-4 w-4" /> Novo produto</Button></div>
      <div className="divide-y divide-border rounded-lg border border-border bg-card">
        {data.map((p) => {
          const category = getCategory(p.category);
          const entry = category && p.model ? findCatalogEntry(category, p.model)?.entry : undefined;
          return <div key={p.id} className="grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-3 p-3">
            <div className="h-14 w-14 overflow-hidden rounded"><ProductImage src={p.image_url} alt={p.name} /></div>
            <div className="min-w-0"><p className="truncate font-medium">{p.name}</p><p className="text-xs text-primary">{category?.label}{entry ? ` • ${entry.label}` : ""}</p><p className="text-sm text-muted-foreground">{brl(p.price_cents)}{p.compare_cents ? ` (de ${brl(p.compare_cents)})` : ""} {!p.active && "• oculto"}</p></div>
            <div className="flex gap-1"><Button size="icon" variant="ghost" onClick={() => setForm(toForm(p))} aria-label="Editar"><Pencil className="h-4 w-4" /></Button><Button size="icon" variant="ghost" onClick={() => { if (confirm(`Excluir ${p.name}?`)) del.mutate(p.id); }} aria-label="Excluir"><Trash2 className="h-4 w-4" /></Button></div>
          </div>;
        })}
      </div>
      <Dialog open={!!form} onOpenChange={(open) => !open && setForm(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{form?.id ? "Editar produto" : "Novo produto"}</DialogTitle></DialogHeader>
          {form && <form className="space-y-3" onSubmit={(event) => { event.preventDefault(); save.mutate(form); }}>
            <div><Label htmlFor="pn">Nome</Label><Input id="pn" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></div>
            <div><Label htmlFor="pcategory">Categoria</Label><select id="pcategory" className={selectClass} value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value, category_group: "", model: "" })}>{catalogCategories.map((category) => <option key={category.slug} value={category.slug}>{category.label}</option>)}</select></div>
            {groups.length > 0 && <div><Label htmlFor="pgroup">Grupo</Label><select id="pgroup" className={selectClass} value={form.category_group} onChange={(event) => setForm({ ...form, category_group: event.target.value, model: "" })}><option value="">Sem grupo</option>{groups.map((group) => <option key={group.slug} value={group.slug}>{group.label}</option>)}</select></div>}
            {models.length > 0 && <div><Label htmlFor="pmodel">Modelo ou subcategoria</Label><select id="pmodel" className={selectClass} value={form.model} onChange={(event) => setForm({ ...form, model: event.target.value })}><option value="">Sem modelo</option>{models.map((model) => <option key={model.slug} value={model.slug}>{model.label}</option>)}</select></div>}
            <div className="grid grid-cols-2 gap-3"><div><Label htmlFor="pp">Preço (R$)</Label><Input id="pp" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} placeholder="199,90" required /></div><div><Label htmlFor="pc">Preço “de” (R$)</Label><Input id="pc" value={form.compare} onChange={(event) => setForm({ ...form, compare: event.target.value })} placeholder="280,00" /></div></div>
            <div className="space-y-2"><Label>Foto do produto</Label>{form.image_url && <div className="h-32 w-32 overflow-hidden rounded border border-border"><ProductImage src={form.image_url} alt={form.name} /></div>}<ProductPhotoUpload onUploaded={(url) => setForm((current) => current && { ...current, image_url: url })} /></div>
            <div><Label htmlFor="pi">Ou cole o link da foto</Label><Input id="pi" value={form.image_url} onChange={(event) => setForm({ ...form, image_url: event.target.value })} placeholder="https://..." /></div>
            <div><Label htmlFor="ps">Tamanhos (separados por vírgula)</Label><Input id="ps" value={form.sizes} onChange={(event) => setForm({ ...form, sizes: event.target.value })} /></div>
            <div><Label htmlFor="pd">Descrição</Label><Textarea id="pd" rows={4} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></div>
            <fieldset className="space-y-3 border-t border-border pt-3"><legend className="text-sm font-medium">Embalagem para envio</legend><div className="grid grid-cols-2 gap-3">{shippingFields.map(([key, label]) => <div key={key}><Label htmlFor={`product-${key}`}>{label}</Label><Input id={`product-${key}`} type="number" min={key === "shipping_weight_kg" ? "0.001" : "1"} step="any" placeholder="Padrão da loja" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} /></div>)}</div></fieldset>
            <div className="grid grid-cols-2 items-end gap-3"><div><Label htmlFor="po">Ordem</Label><Input id="po" type="number" value={form.sort} onChange={(event) => setForm({ ...form, sort: event.target.value })} /></div><label className="flex items-center gap-2 pb-2 text-sm"><Switch checked={form.active} onCheckedChange={(value) => setForm({ ...form, active: value })} /> Visível na loja</label></div>
            <Button className="w-full" disabled={save.isPending}>Salvar</Button>
          </form>}
        </DialogContent>
      </Dialog>
    </div>
  );
}
