export type CatalogEntry = {
  slug: string;
  label: string;
  children?: CatalogEntry[];
};

export type CatalogCategory = {
  slug: string;
  label: string;
  description: string;
  children?: CatalogEntry[];
};

export type CatalogProduct = {
  name: string;
  category: string;
  category_group: string;
  model: string;
  price_cents: number;
  compare_cents: number | null;
};

export const catalogCategories: CatalogCategory[] = [
  {
    slug: "camisetas",
    label: "Camisetas",
    description: "Camisetas para todos os estilos, das básicas às oversized.",
    children: [
      { slug: "premium", label: "Camisetas Premium" },
      { slug: "brooks-zara", label: "Camisetas Brooks e Zara" },
      { slug: "jordan", label: "Camisetas Jordan" },
      { slug: "tommy", label: "Camisetas Tommy" },
      { slug: "dri-fit", label: "Camisetas Dri-Fit" },
      { slug: "polo", label: "Camisetas Polo" },
      { slug: "oversized", label: "Camisetas Oversized" },
      {
        slug: "time",
        label: "Camisetas de Time",
        children: [
          { slug: "tailandesa-1-1", label: "Tailandesa 1.1" },
          { slug: "nacional", label: "Nacional" },
        ],
      },
    ],
  },
  {
    slug: "bermudas",
    label: "Bermudas",
    description: "Bermudas de moletom, elastano, jogador e Jordan.",
    children: [
      { slug: "moletom", label: "Moletom" },
      { slug: "jordan", label: "Bermudas Jordan" },
      { slug: "elastano", label: "Elastano" },
      { slug: "jogador", label: "Jogador" },
    ],
  },
  { slug: "calcas", label: "Calças", description: "Calças jeans, jogador e moletom." },
  {
    slug: "tenis",
    label: "Tênis",
    description: "Tênis casuais e importados para um novo estilo em cada passo.",
    children: [
      {
        slug: "casuais",
        label: "Tênis Casuais",
        children: [
          { slug: "court-vision", label: "Court Vision" },
          { slug: "air-force", label: "Air Force" },
          { slug: "dunk", label: "Dunk" },
          { slug: "tommy", label: "Tommy" },
          { slug: "mcqueen", label: "McQueen" },
          { slug: "adidas", label: "Adidas" },
          { slug: "puma", label: "Puma" },
          { slug: "air-jordan", label: "Air Jordan" },
          { slug: "gucci", label: "Gucci" },
        ],
      },
      {
        slug: "importados",
        label: "Tênis Importados",
        children: [
          { slug: "air-max-tn", label: "Air Max TN" },
          { slug: "12-molas", label: "12 Molas" },
          { slug: "air-max-dn", label: "Air Max DN" },
          { slug: "air-max-95", label: "Air Max 95" },
          { slug: "nocta", label: "Nocta" },
          { slug: "air-max-90", label: "Air Max 90" },
          { slug: "asics", label: "Asics" },
        ],
      },
    ],
  },
  { slug: "chinelos", label: "Chinelos", description: "Slides e chinelos para o dia a dia." },
  {
    slug: "conjuntos",
    label: "Conjuntos",
    description: "Conjuntos casuais, Dri-Fit e importados.",
    children: [
      { slug: "calor", label: "Calor" },
      { slug: "dri-fit", label: "Conjuntos Dri-Fit" },
      { slug: "gringos", label: "Conjuntos Gringos" },
    ],
  },
  {
    slug: "inverno",
    label: "Inverno",
    description: "Moletons, jaquetas, suéteres e conjuntos de inverno.",
    children: [
      { slug: "sueter-meio-ziper", label: "Suéteres Meio Zíper" },
      { slug: "jaqueta-zara", label: "Jaqueta Zara" },
      { slug: "moletons", label: "Moletons" },
      { slug: "conjuntos-inverno", label: "Conjuntos Inverno" },
    ],
  },
  {
    slug: "acessorios",
    label: "Acessórios",
    description: "Bonés, meias, cuecas e bags para completar o visual.",
    children: [
      { slug: "bones", label: "Bonés" },
      { slug: "meias", label: "Meias" },
      { slug: "cuecas", label: "Cuecas" },
      { slug: "bags", label: "Bags" },
    ],
  },
];

export function getCategory(slug: string) {
  return catalogCategories.find((category) => category.slug === slug);
}

export function findCatalogEntry(category: CatalogCategory, slug: string): { entry: CatalogEntry; parent?: CatalogEntry } | undefined {
  for (const entry of category.children ?? []) {
    if (entry.slug === slug) return { entry };
    const child = entry.children?.find((item) => item.slug === slug);
    if (child) return { entry: child, parent: entry };
  }
  return undefined;
}

export function filterCatalogProducts<T extends CatalogProduct>(products: T[], categorySlug: string, entrySlug?: string) {
  const category = getCategory(categorySlug);
  if (!category) return [];
  let result = products.filter((product) => product.category === categorySlug);
  if (!entrySlug) return result;
  const found = findCatalogEntry(category, entrySlug);
  if (!found) return [];
  if (found.entry.children) {
    const models = found.entry.children.map((child) => child.slug);
    result = result.filter((product) => product.category_group === entrySlug || models.includes(product.model));
  } else {
    result = result.filter((product) => product.model === entrySlug);
  }
  return result;
}

export function filterPromotions<T extends { price_cents: number; compare_cents: number | null }>(products: T[]) {
  return products.filter((product) => product.compare_cents !== null && product.compare_cents > product.price_cents);
}

export function searchCatalogProducts<T extends { name: string; description?: string }>(products: T[], query: string) {
  const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const term = normalize(query);
  if (!term) return products;
  return products.filter((product) => normalize(`${product.name} ${product.description ?? ""}`).includes(term));
}

export function categoryGroups(categorySlug: string) {
  return getCategory(categorySlug)?.children?.filter((entry) => entry.children) ?? [];
}

export function categoryModels(categorySlug: string, groupSlug: string) {
  const category = getCategory(categorySlug);
  if (!category) return [];
  if (groupSlug) return categoryGroups(categorySlug).find((group) => group.slug === groupSlug)?.children ?? [];
  return category.children?.filter((entry) => !entry.children) ?? [];
}
