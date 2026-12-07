import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatClock, remainingSeconds } from "@/lib/checkout-timer";

const KEY = "style-checkout-started";

export function useCheckoutTimer() {
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const saved = Number(window.sessionStorage.getItem(KEY));
    const start = saved > 0 ? saved : Date.now();
    window.sessionStorage.setItem(KEY, String(start));
    setStartedAt(start);
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const seconds = startedAt === null ? 900 : remainingSeconds(startedAt, now);
  const restart = () => { const start = Date.now(); window.sessionStorage.setItem(KEY, String(start)); setStartedAt(start); setNow(start); };
  const finish = () => window.sessionStorage.removeItem(KEY);
  return { seconds, expired: seconds === 0, restart, finish };
}

export function CheckoutTimer({ seconds, expired, onRestart }: { seconds: number; expired: boolean; onRestart: () => void }) {
  if (expired) return (
    <div role="alert" className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-destructive bg-destructive/10 p-4">
      <p className="min-w-0 text-sm"><strong className="block">Tempo esgotado</strong>Sua reserva expirou. Reinicie para concluir o pagamento.</p>
      <Button type="button" onClick={onRestart} className="shrink-0">Reiniciar</Button>
    </div>
  );
  return (
    <div className="flex items-center justify-center gap-3 rounded-lg bg-primary px-4 py-3 text-primary-foreground">
      <Clock className="h-5 w-5 shrink-0" />
      <p className="text-sm font-semibold">Seu pedido está reservado por <span aria-live="off" className="font-display text-2xl tabular-nums">{formatClock(seconds)}</span></p>
    </div>
  );
}
