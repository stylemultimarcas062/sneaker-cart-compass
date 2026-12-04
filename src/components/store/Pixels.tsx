import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "@tanstack/react-router";
import { settingsQuery } from "@/lib/queries";

function addScript(id: string, src: string | null, inline?: string) {
  if (document.getElementById(id)) return;
  const s = document.createElement("script");
  s.id = id;
  if (src) { s.src = src; s.async = true; }
  if (inline) s.text = inline;
  document.head.appendChild(s);
}
const clean = (v: string) => v.replace(/[^A-Za-z0-9-]/g, "");

export function Pixels() {
  const { data } = useQuery(settingsQuery);
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith("/admin");
  useEffect(() => {
    if (!data || isAdmin) return;
    const fb = clean(data.meta_pixel_id ?? "");
    if (fb) addScript("fb-pixel", null, `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${fb}');`);
    const ga = clean(data.google_tag_id ?? "");
    if (ga) { addScript("gtag-src", `https://www.googletagmanager.com/gtag/js?id=${ga}`); addScript("gtag-init", null, `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${ga}');`); }
    const tt = clean(data.tiktok_pixel_id ?? "");
    if (tt) addScript("tt-pixel", null, `!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify"];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.load=function(e){var s=d.createElement("script");s.async=!0;s.src="https://analytics.tiktok.com/i18n/pixel/events.js?sdkid="+e+"&lib="+t;d.head.appendChild(s)};ttq.load('${tt}');}(window,document,'ttq');`);
  }, [data, isAdmin]);
  useEffect(() => {
    if (isAdmin) return;
    const w = window as Window & { fbq?: (...a: unknown[]) => void; ttq?: { page: () => void } };
    w.fbq?.("track", "PageView");
    w.ttq?.page();
  }, [pathname, isAdmin, data]);
  return null;
}
