import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/tenis")({
  beforeLoad: () => { throw redirect({ to: "/categoria/$category", params: { category: "tenis" } }); },
});
