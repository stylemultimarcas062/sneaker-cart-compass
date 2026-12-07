import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { isHexColor } from "@/lib/checkout-timer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

type Form = { theme_primary: string; theme_accent: string; bump_enabled: boolean; bump_product_id: string; bump_title: string; bump_text: string };

export function AdminAppearance() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["admin", "settings"], queryFn: async () => (await supabase.from("settings").select("*").eq("id", 1).single()).data });
  const { data: products } = useQuery({ queryKey: ["admin", "products"], queryFn: async () => (await supabase.from("products").select("*").order("sort")).data ?? [] });
  const [f, setF] = useState<Form | null>(null);
  useEffect(() => { if (data && !f) setF({ theme_primary: data.theme_primary, theme_accent: data.theme_accent, bump_enabled: data.bump_enabled, bump_product_id: data.bump_product_id ?? "", bump_title: data.bump_title, bump_text: data.bump_text }); }, [data, f]);
  const save = useMutation({
    mutationFn: async (v: Form) => {
      if (!isHexColor(v.theme_primary) || !isHexColor(v.theme_accent)) throw new Error("Escolha cores válidas.");
      if (v.bump_enabled && !v.bump_product_id) throw new Error("Escolha o produto da oferta.");
      const { error } = await supabase.from("settings").update({ ...v, bump_product_id: v.bump_product_id || null, updated_at: new Date().toISOString() }).eq("id", 1);
      if (error) throw new Error("Erro ao salvar");
    },
    onSuccess: () => { toast.success("Aparência e oferta salvas"); qc.invalidateQueries({ queryKey: ["settings"] }); qc.invalidateQueries({ queryKey: ["admin", "settings"] }); },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Erro ao salvar"),
  });
  if (!f) return <p className="text-muted-foreground">Carregando...</p>;
  const color = (key: "theme_primary" | "theme_accent", label: string) => (
    <div><Label htmlFor={key}>{label}</Label><div className="mt-1 grid grid-cols-[48px_minmax(0,1fr)] gap-2"><input id={key} type="color" value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })} className="h-10 w-12 cursor-pointer rounded border border-input bg-background" /><Input aria-label={`${label} em código`} value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })} /></div></div>
  );
  return (
    <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); save.mutate(f); }}>
      <section className="space-y-4 rounded-lg border border-border bg-card p-5">
        <h2 className="font-semibold">Cores do site</h2>
        <div className="grid gap-4 sm:grid-cols-2">{color("theme_primary", "Cor principal (botões e destaques)")}{color("theme_accent", "Cor de destaque (selos e ofertas)")}</div>
        <Button type="button" variant="outline" onClick={() => setF({ ...f, theme_primary: "#f26b1d", theme_accent: "#f5c518" })}>Voltar às cores da marca</Button>
      </section>
      <section className="space-y-4 rounded-lg border border-border bg-card p-5">
        <div className="flex items-center justify-between gap-3"><h2 className="font-semibold">Order bump (oferta no checkout)</h2><label className="flex items-center gap-2 text-sm">Ativo <Switch checked={f.bump_enabled} onCheckedChange={(v) => setF({ ...f, bump_enabled: v })} /></label></div>
        <div><Label htmlFor="bump-product">Produto oferecido</Label><select id="bump-product" value={f.bump_product_id} onChange={(e) => setF({ ...f, bump_product_id: e.target.value })} className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"><option value="">Escolha um produto</option>{products?.filter((p) => p.active).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select><p className="mt-1 text-xs text-muted-foreground">O cliente paga o preço cadastrado no produto. Para dar desconto, ajuste o preço dele em Produtos.</p></div>
        <div><Label htmlFor="bump-title">Título da oferta</Label><Input id="bump-title" maxLength={80} value={f.bump_title} onChange={(e) => setF({ ...f, bump_title: e.target.value })} /></div>
        <div><Label htmlFor="bump-text">Texto da oferta</Label><Input id="bump-text" maxLength={200} value={f.bump_text} onChange={(e) => setF({ ...f, bump_text: e.target.value })} /></div>
      </section>
      <Button disabled={save.isPending}>Salvar aparência e oferta</Button>
    </form>
  );
}
