import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import estilo from "@/assets/capa-estilo.jpg.asset.json";
import estiloMob from "@/assets/capa-estilo-mobile.jpg.asset.json";
import entrega from "@/assets/capa-entrega.jpg.asset.json";
import entregaMob from "@/assets/capa-entrega-mobile.jpg.asset.json";

const slides: { desk: string; mob: string; alt: string; to: "/promocoes" | "/produtos" }[] = [
  { desk: estilo.url, mob: estiloMob.url, alt: "Estilo que te destaca — novas peças: calçados, camisetas, acessórios", to: "/promocoes" },
  { desk: entrega.url, mob: entregaMob.url, alt: "Onde estiver, levamos até você — entrega para todo o Brasil", to: "/produtos" },
];

export function HeroBanners() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => { setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % slides.length), 6000);
    return () => clearInterval(id);
  }, [playing]);
  const go = (i: number) => { setPlaying(false); setIndex((i + slides.length) % slides.length); };

  return (
    <section aria-label="Destaques" className="relative overflow-hidden bg-card">
      <div className="flex transition-transform duration-700 ease-out" style={{ transform: `translateX(-${index * 100}%)` }}>
        {slides.map((s, i) => (
          <Link key={s.desk} to={s.to} className="block w-full shrink-0" aria-hidden={i !== index} tabIndex={i === index ? 0 : -1}>
            <picture>
              <source media="(min-width: 768px)" srcSet={s.desk} />
              <img src={s.mob} alt={s.alt} loading={i === 0 ? "eager" : "lazy"} {...(i === 0 ? { fetchPriority: "high" as const } : {})} className="block aspect-[830/640] w-full object-cover md:aspect-[1680/640]" />
            </picture>
          </Link>
        ))}
      </div>
      <button type="button" onClick={() => go(index - 1)} aria-label="Banner anterior" className="absolute left-2 top-[calc(50%-1rem)] -translate-y-1/2 rounded-full bg-background/70 p-2 hover:bg-primary hover:text-primary-foreground md:left-4"><ChevronLeft className="h-5 w-5" /></button>
      <button type="button" onClick={() => go(index + 1)} aria-label="Próximo banner" className="absolute right-2 top-[calc(50%-1rem)] -translate-y-1/2 rounded-full bg-background/70 p-2 hover:bg-primary hover:text-primary-foreground md:right-4"><ChevronRight className="h-5 w-5" /></button>
      <div className="flex items-center justify-center gap-2 border-b border-border py-2">
        {slides.map((s, i) => (
          <button key={s.desk} type="button" onClick={() => go(i)} aria-label={`Ir para o banner ${i + 1}`} className={`h-2 rounded-full transition-all ${i === index ? "w-6 bg-primary" : "w-2 bg-foreground/50"}`} />
        ))}
        <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pausar banners" : "Tocar banners"} className="ml-1">
          {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
        </button>
      </div>
    </section>
  );
}
