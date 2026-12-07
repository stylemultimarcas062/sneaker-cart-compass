import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { LayoutDashboard, ShoppingCart, Package, Palette, Settings, Receipt, LogOut, ExternalLink } from "lucide-react";
import logo from "@/assets/style-multimarcas-logo-oficial.jpg.asset.json";
import { supabase } from "@/integrations/supabase/client";
import { useAdmin } from "@/lib/use-admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Painel — Style Multimarcas" }, { name: "robots", content: "noindex" }] }),
  component: AdminLayout,
});

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"in" | "up">("in");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) toast.error("E-mail ou senha incorretos.");
    } else {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/admin` } });
      if (error) toast.error(error.message); else toast.success("Conta criada! Confirme pelo link enviado ao seu e-mail.");
    }
    setBusy(false);
  };
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-xl border border-border bg-card p-6">
        <img src={logo.url} alt="Style Multimarcas" className="mx-auto h-auto w-64 max-w-full rounded object-contain" />
        <h1 className="text-center font-display text-3xl">Painel administrativo</h1>
        <div><Label htmlFor="ae">E-mail</Label><Input id="ae" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div><Label htmlFor="ap">Senha</Label><Input id="ap" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        <Button className="w-full" disabled={busy}>{mode === "in" ? "Entrar" : "Criar conta"}</Button>
        <button type="button" className="w-full text-center text-sm text-muted-foreground underline" onClick={() => setMode(mode === "in" ? "up" : "in")}>
          {mode === "in" ? "Primeiro acesso? Criar conta" : "Já tenho conta"}
        </button>
      </form>
    </div>
  );
}

const nav = [
  { to: "/admin", label: "Visão geral", icon: LayoutDashboard },
  { to: "/admin/pedidos", label: "Pedidos", icon: Receipt },
  { to: "/admin/carrinhos", label: "Carrinhos", icon: ShoppingCart },
  { to: "/admin/produtos", label: "Produtos", icon: Package },
  { to: "/admin/aparencia", label: "Aparência e ofertas", icon: Palette },
  { to: "/admin/configuracoes", label: "Configurações", icon: Settings },
] as const;

function AdminLayout() {
  const { session, isAdmin, loading } = useAdmin();
  if (!session) return <Login />;
  if (loading) return <p className="p-10 text-center text-muted-foreground">Carregando...</p>;
  if (!isAdmin) return (
    <div className="p-10 text-center">
      <p>Esta conta não tem acesso ao painel.</p>
      <Button variant="outline" className="mt-4" onClick={() => supabase.auth.signOut()}>Sair</Button>
    </div>
  );
  return (
    <div className="min-h-screen md:grid md:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="border-b border-border bg-sidebar p-4 md:min-h-screen md:border-b-0 md:border-r">
        <div className="mb-6 flex items-center gap-2">
          <img src={logo.url} alt="" className="h-10 w-28 rounded object-contain" />
          <span className="font-display text-xl">PAINEL</span>
        </div>
        <nav className="flex gap-1 overflow-x-auto md:flex-col">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: true }} className="flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent" activeProps={{ className: "bg-sidebar-accent text-primary" }}>
              <n.icon className="h-4 w-4" /> {n.label}
            </Link>
          ))}
          <Link to="/" className="flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent"><ExternalLink className="h-4 w-4" /> Ver loja</Link>
          <button onClick={() => supabase.auth.signOut()} className="flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent"><LogOut className="h-4 w-4" /> Sair</button>
        </nav>
      </aside>
      <main className="p-4 md:p-8"><Outlet /></main>
    </div>
  );
}
