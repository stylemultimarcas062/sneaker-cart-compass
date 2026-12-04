import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/carrinho")({
  beforeLoad: () => { throw redirect({ to: "/checkout" }); },
});
