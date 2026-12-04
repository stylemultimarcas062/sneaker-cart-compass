type W = Window & { fbq?: (...a: unknown[]) => void; gtag?: (...a: unknown[]) => void; ttq?: { track: (...a: unknown[]) => void } };
export function track(event: "AddToCart" | "InitiateCheckout" | "Purchase" | "ViewContent", value?: number) {
  if (typeof window === "undefined") return;
  const w = window as W;
  const params = value != null ? { value: value / 100, currency: "BRL" } : {};
  w.fbq?.("track", event, params);
  const ga: Record<string, string> = { AddToCart: "add_to_cart", InitiateCheckout: "begin_checkout", Purchase: "purchase", ViewContent: "view_item" };
  w.gtag?.("event", ga[event] ?? event, params);
  w.ttq?.track(event === "AddToCart" ? "AddToCart" : event === "Purchase" ? "CompletePayment" : event, params);
}
