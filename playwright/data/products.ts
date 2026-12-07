/** Seed products used by read-only tests. Tests that change a product create their own. */
export const seedProducts = {
  laptop: { id: 1, name: 'ProBook 14 Ultra', brand: 'Zentra', price: 1169.1 },
  searchable: { id: 3, name: 'AirLite 13' },
  outOfStock: { id: 5, name: 'Chromebook Go 11' },
} as const;
