import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Mail } from "lucide-react";
import { toast } from "sonner";
import { subscribeNewsletter } from "@/lib/store.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const subscribe = useServerFn(subscribeNewsletter);
  const mutation = useMutation({
    mutationFn: () => subscribe({ data: { email } }),
    onSuccess: () => { setEmail(""); toast.success("E-mail cadastrado! Você vai receber nossas novidades."); },
    onError: () => toast.error("Não foi possível cadastrar. Confira o e-mail e tente novamente."),
  });

  return (
    <section className="border-y border-border bg-card">
      <div className="mx-auto grid max-w-5xl items-center gap-5 px-4 py-10 text-center md:grid-cols-[minmax(0,1fr)_minmax(320px,0.8fr)] md:text-left">
        <div>
          <div className="flex items-center justify-center gap-2 text-primary md:justify-start"><Mail className="h-5 w-5" /><span className="text-xs font-bold uppercase tracking-[0.2em]">Não perca nada</span></div>
          <h2 className="mt-2 font-display text-3xl md:text-4xl">Novidades da Style no seu e-mail</h2>
          <p className="mt-1 text-sm text-muted-foreground">Cadastre-se para receber lançamentos e promoções.</p>
        </div>
        <form className="flex flex-col gap-2 sm:flex-row" onSubmit={(event) => { event.preventDefault(); mutation.mutate(); }}>
          <Input type="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Seu melhor e-mail" aria-label="Seu melhor e-mail" className="h-11" />
          <Button type="submit" size="lg" disabled={mutation.isPending} className="shrink-0">{mutation.isSuccess ? <CheckCircle2 className="h-4 w-4" /> : null}{mutation.isPending ? "Cadastrando..." : "Cadastrar"}</Button>
        </form>
      </div>
    </section>
  );
}
