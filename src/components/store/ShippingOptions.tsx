import { Loader2, RefreshCw, Truck, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { brl } from "@/lib/format";
import { isExpressShipping, prioritizeExpressShipping, type ShippingResult } from "@/lib/shipping";

export function ShippingOptions({ result, loading, error, selected, onSelect, onRefresh, validCep }: {
  result: ShippingResult | undefined; loading: boolean; error: string | null; selected: number | null;
  onSelect: (id: number) => void; onRefresh: () => void; validCep: boolean;
}) {
  const options = prioritizeExpressShipping(result?.options ?? []);
  return <div className="space-y-3 border-t border-border pt-4" aria-live="polite">
    <h3 className="flex items-center gap-2 text-sm font-semibold"><Truck className="h-4 w-4 text-primary" /> Opções de envio</h3>
    {!validCep ? <p className="text-sm text-muted-foreground">Informe seu CEP para consultar o envio.</p> : loading ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Calculando frete...</p> : result?.enabled === false ? <p className="text-sm text-muted-foreground">Entrega combinada com a loja pelo WhatsApp.</p> : error ? <div className="space-y-2"><p className="text-sm text-destructive">{error}</p><Button type="button" variant="outline" size="sm" onClick={onRefresh}><RefreshCw className="h-4 w-4" /> Tentar novamente</Button></div> : <div role="radiogroup" aria-label="Opções de envio" className="space-y-2">
      {options.length > 0 && !options.some(isExpressShipping) && <p className="text-sm text-muted-foreground">Entrega expressa de 1 a 3 dias úteis indisponível para este CEP nesta cotação.</p>}
      {options.map((option) => <label key={option.id} className={`flex cursor-pointer items-center gap-3 rounded-md border p-3 ${selected === option.id ? "border-primary bg-primary/5" : "border-border"}`}>
        <input type="radio" name="shipping" value={option.id} checked={selected === option.id} onChange={() => onSelect(option.id)} className="accent-primary" />
        <span className="min-w-0 flex-1">{isExpressShipping(option) && <span className="mb-1 flex items-center gap-1 text-xs font-semibold text-primary"><Zap className="h-3 w-3 shrink-0" /> Entrega expressa</span>}<span className="block text-sm font-medium">{option.company} • {option.name}</span><span className="block text-xs text-muted-foreground">{option.days_max === null ? "Prazo a confirmar" : option.days_min === option.days_max ? `${option.days_max} dias úteis` : `${option.days_min} a ${option.days_max} dias úteis`} após postagem</span></span>
        <span className="shrink-0 text-sm font-semibold text-primary">{option.price_cents === 0 ? "Grátis" : brl(option.price_cents)}</span>
      </label>)}
    </div>}
  </div>;
}