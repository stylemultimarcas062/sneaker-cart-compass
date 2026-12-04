import { describe, expect, it } from "vitest";
import { filterCatalogProducts, filterPromotions, searchCatalogProducts } from "@/lib/catalog";

const products = [
  { name: "Tênis NK Court Vision Alta", category: "tenis", category_group: "casuais", model: "court-vision", price_cents: 19990, compare_cents: 28000 },
  { name: "Tênis NK Air Max TN", category: "tenis", category_group: "importados", model: "air-max-tn", price_cents: 39990, compare_cents: null },
  { name: "Camiseta Polo", category: "camisetas", category_group: "", model: "polo", price_cents: 11990, compare_cents: 11990 },
];

describe("Catálogo", () => {
  it("coloca Court Vision somente na subcategoria Court Vision", () => {
    expect(filterCatalogProducts(products, "tenis", "court-vision").map((product) => product.name)).toEqual(["Tênis NK Court Vision Alta"]);
  });

  it("separa os importados dos tênis casuais", () => {
    expect(filterCatalogProducts(products, "tenis", "casuais")).toHaveLength(1);
    expect(filterCatalogProducts(products, "tenis", "importados")[0]?.name).toBe("Tênis NK Air Max TN");
  });

  it("mostra em promoções somente preço de comparação maior que o atual", () => {
    expect(filterPromotions(products).map((product) => product.name)).toEqual(["Tênis NK Court Vision Alta"]);
  });

  it("busca nomes sem diferenciar acentos", () => {
    expect(searchCatalogProducts(products, "tenis polo")).toHaveLength(0);
    expect(searchCatalogProducts(products, "polo")[0]?.name).toBe("Camiseta Polo");
  });
});
