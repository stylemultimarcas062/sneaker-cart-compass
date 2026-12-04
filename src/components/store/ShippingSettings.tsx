import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { maskCep, onlyDigits } from "@/lib/checkout";
import { packageSchema, shippingFields, shippingFormValues, shippingRowValues, type ShippingField } from "@/lib/shipping";

type Form = Record<ShippingField, string> & { enabled: boolean; cep: string; email: string };
export function ShippingSettings() {
  const qc = useQueryClient();
  const settings = useQuery({ queryKey: ["admin", "settings"], queryFn: async () => {
    const { data, error } = await supabase.from("settings").select("*").eq("id", 1).single();
    if (error) throw error;
    return data;
  } });
  const [form, setForm] = useState<Form | null>(null);
  useEffect(() => { if (settings.data && !form) setForm({ ...shippingFormValues(settings.data), enabled: settings.data.shipping_enabled, cep: maskCep(settings.data.shipping_origin_cep ?? ""), email: settings.data.shipping_contact_email ?? "" }); }, [settings.data, form]);
  const save = useMutation({ mutationFn: async (f: Form) => {
    const dimensions = shippingRowValues(f);
    if (f.enabled && (!/^\d{8}$/.test(onlyDigits(f.cep)) || !z.email().safeParse(f.email.trim()).success || !packageSchema.safeParse({ weight: dimensions.shipping_weight_kg, height: dimensions.shipping_height_cm, width: dimensions.shipping_width_cm, length: dimensions.shipping_length_cm }).success)) {
      throw new Error("Confira CEP, e-mail, peso e medidas antes de ativar os envios.");
    }
    const { error } = await supabase.from("settings").update({ ...dimensions, shipping_enabled: f.enabled, shipping_origin_cep: onlyDigits(f.cep), shipping_contact_email: f.email.trim(), updated_at: new Date().toISOString() }).eq("id", 1);
    if (error) throw error;
  }, onSuccess: () => { toast.success("Envios salvos"); void qc.invalidateQueries({ queryKey: ["admin", "settings"] }); void qc.invalidateQueries({ queryKey: ["shipping"] }); }, onError: (e) => toast.error(e instanceof Error ? e.message : "Erro ao salvar envios") });
  if (!form) return <p className="text-sm text-muted-foreground">{settings.isError ? "Não foi possível carregar os envios." : "Carregando envios..."}</p>;
  return <form className="space-y-4 border-t border-border pt-6" onSubmit={(e) => { e.preventDefault(); save.mutate(form); }}>
    <div className="flex items-center justify-between gap-4"><h2 className="text-lg font-semibold">Envios • SuperFrete</h2><label className="flex items-center gap-2 text-sm"><Switch checked={form.enabled} onCheckedChange={(enabled) => setForm({ ...form, enabled })} /> Ativo</label></div>
    <div><Label htmlFor="shipping-origin">CEP de origem</Label><Input id="shipping-origin" value={form.cep} inputMode="numeric" onChange={(e) => setForm({ ...form, cep: maskCep(e.target.value) })} /></div>
    <div><Label htmlFor="shipping-email">E-mail de contato</Label><Input id="shipping-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
    <h3 className="text-sm font-medium">Embalagem padrão por produto</h3>
    <div className="grid grid-cols-2 gap-3">{shippingFields.map(([key, label]) => <div key={key}><Label htmlFor={`default-${key}`}>{label}</Label><Input id={`default-${key}`} type="number" min={key === "shipping_weight_kg" ? "0.001" : "1"} step="any" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} /></div>)}</div>
    <Button disabled={save.isPending}>Salvar envios</Button>
  </form>;
}