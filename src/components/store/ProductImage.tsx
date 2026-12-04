import logo from "@/assets/style-multimarcas-logo-oficial.jpg.asset.json";
export function ProductImage({ src, alt, eager }: { src: string; alt: string; eager?: boolean }) {
  if (src) return <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} className="h-full w-full object-cover" />;
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-card p-6">
      <img src={logo.url} alt="" loading="lazy" className="w-2/3 opacity-60" />
      <span className="text-xs text-muted-foreground">Foto em breve</span>
    </div>
  );
}
