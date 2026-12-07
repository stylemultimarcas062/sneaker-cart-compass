import { useState } from "react";
import { toast } from "sonner";
import { Loader2, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const TEN_YEARS = 60 * 60 * 24 * 365 * 10;

export function ProductPhotoUpload({ onUploaded }: { onUploaded: (url: string) => void }) {
  const [busy, setBusy] = useState(false);
  const upload = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) { toast.error("A foto deve ter até 8 MB."); return; }
    setBusy(true);
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from("product-photos").upload(path, file, { contentType: file.type });
    if (error) { setBusy(false); toast.error("Não foi possível enviar a foto."); return; }
    const { data, error: signError } = await supabase.storage.from("product-photos").createSignedUrl(path, TEN_YEARS);
    setBusy(false);
    if (signError || !data) { toast.error("Foto enviada, mas não foi possível gerar o link."); return; }
    onUploaded(data.signedUrl);
    toast.success("Foto adicionada. Clique em Salvar.");
  };
  return (
    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-primary p-3 text-sm text-primary hover:bg-primary/5">
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
      {busy ? "Enviando..." : "Enviar foto do computador ou celular"}
      <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={(e) => void upload(e.target.files?.[0])} />
    </label>
  );
}
