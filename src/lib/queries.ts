import { queryOptions } from "@tanstack/react-query";
import { getProducts, getProduct, getSettings } from "./store.functions";
export const productsQuery = queryOptions({ queryKey: ["products"], queryFn: () => getProducts() });
export const productQuery = (slug: string) => queryOptions({ queryKey: ["product", slug], queryFn: () => getProduct({ data: { slug } }) });
export const settingsQuery = queryOptions({ queryKey: ["settings"], queryFn: () => getSettings(), staleTime: 60_000 });
