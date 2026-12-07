import { useQuery } from "@tanstack/react-query";
import { settingsQuery } from "@/lib/queries";
import { isHexColor } from "@/lib/checkout-timer";

export function ThemeColors() {
  const { data } = useQuery(settingsQuery);
  const primary = data?.theme_primary && isHexColor(data.theme_primary) ? data.theme_primary : null;
  const accent = data?.theme_accent && isHexColor(data.theme_accent) ? data.theme_accent : null;
  if (!primary && !accent) return null;
  const css = `:root{${primary ? `--primary:${primary};--ring:${primary};` : ""}${accent ? `--accent:${accent};` : ""}}`;
  return <style>{css}</style>;
}
