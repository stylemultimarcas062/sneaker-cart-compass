import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShippingSettings } from "@/components/store/ShippingSettings";

export const Route = createFileRoute("/admin/configuracoes")({
  head: () => ({ meta: [{ title: "Configurações da loja — Style Multimarcas" }, { name: "description", content: "Gerencie contatos, pixels e envios da Style Multimarcas." }, { property: "og:title", content: "Configurações da loja — Style Multimarcas" }, { property: "og:description", content: "Configurações e envios da loja." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: SettingsPage,
});
const fields = [
  ["store_name", "Nome da loja", ""],
  ["announcement", "Faixa de aviso no topo", "Frete grátis acima de R$ 299"],
  ["whatsapp", "WhatsApp principal (com DDD)", "62981728550"],
  ["whatsapp_secondary", "WhatsApp secundário (com DDD)", "62982235537"],
  ["meta_pixel_id", "Pixel do Facebook/Instagram (Meta) — ID", "123456789012345"],
  ["google_tag_id", "Google Analytics / Google Ads — ID", "G-XXXXXXX ou AW-XXXXXXX"],
  ["tiktok_pixel_id", "Pixel do TikTok — ID", "CXXXXXXXXXXXXX"],
] as const;
type K = (typeof fields)[number][0];

function SettingsPage() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["admin", "settings"], queryFn: async () => (await supabase.from("settings").select("*").eq("id", 1).single()).data });
  const [f, setF] = useState<Record<K, string> | null>(null);
  useEffect(() => { if (data && !f) setF({ store_name: data.store_name, announcement: data.announcement, whatsapp: data.whatsapp, whatsapp_secondary: data.whatsapp_secondary, meta_pixel_id: data.meta_pixel_id, google_tag_id: data.google_tag_id, tiktok_pixel_id: data.tiktok_pixel_id }); }, [data, f]);
  const save = useMutation({
    mutationFn: async (v: Record<K, string>) => { const { error } = await supabase.from("settings").update({ ...v, updated_at: new Date().toISOString() }).eq("id", 1); if (error) throw error; },
    onSuccess: () => { toast.success("Configurações salvas"); qc.invalidateQueries({ queryKey: ["settings"] }); qc.invalidateQueries({ queryKey: ["admin", "settings"] }); },
    onError: () => toast.error("Erro ao salvar"),
  });
  if (!f) return <p className="text-muted-foreground">Carregando...</p>;
  return <div className="max-w-xl space-y-6"><h1 className="font-display text-4xl">Configurações</h1><form className="space-y-4 rounded-lg border border-border bg-card p-5" onSubmit={(event) => { event.preventDefault(); save.mutate(f); }}>{fields.map(([key, label, placeholder]) => <div key={key}><Label htmlFor={key}>{label}</Label><Input id={key} value={f[key]} placeholder={placeholder} onChange={(event) => setF({ ...f, [key]: event.target.value })} /></div>)}<p className="text-xs text-muted-foreground">O botão flutuante usa o WhatsApp principal. Os dois números aparecem no rodapé.</p><Button disabled={save.isPending}>Salvar</Button></form><ShippingSettings /><div className="rounded-lg border border-border bg-card p-5 text-sm"><h2 className="mb-2 font-semibold">Domínio próprio</h2><p className="text-muted-foreground">Depois de publicar a loja, conecte ou compre um domínio (ex.: stylemultimarcas.com.br) em Configurações do projeto → Domínios, no editor do Lovable.</p></div></div>;
}
