import { createFileRoute } from "@tanstack/react-router";
import { AdminAppearance } from "@/components/store/AdminAppearance";

export const Route = createFileRoute("/admin/aparencia")({
  head: () => ({ meta: [{ title: "Aparência e ofertas — Style Multimarcas" }, { name: "robots", content: "noindex" }] }),
  component: AppearancePage,
});

function AppearancePage() {
  return <div className="max-w-2xl space-y-6"><h1 className="font-display text-4xl">Aparência e ofertas</h1><AdminAppearance /></div>;
}
