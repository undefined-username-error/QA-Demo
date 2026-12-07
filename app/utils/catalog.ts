// The catalog keeps its filters in the URL. These helpers convert between the two.

export interface Filters {
  brands: string[]
  price: [number, number]
  minRating: number
  inStock: boolean
  onSale: boolean
}

type Query = Record<string, unknown>
type QueryPatch = Record<string, string | undefined>

export const MAX_PRICE = 3500

export const emptyFilters = (): Filters => ({
  brands: [],
  price: [0, MAX_PRICE],
  minRating: 0,
  inStock: false,
  onSale: false,
})

/** A single text value from the URL query. */
export const queryValue = (query: Query, key: string) => {
  const value = query[key]
  return typeof value === 'string' ? value : undefined
}

export const readFilters = (query: Query): Filters => ({
  brands: queryValue(query, 'brand')?.split(',').filter(Boolean) ?? [],
  price: [Number(queryValue(query, 'minPrice') ?? 0), Number(queryValue(query, 'maxPrice') ?? MAX_PRICE)],
  minRating: Number(queryValue(query, 'minRating') ?? 0),
  inStock: queryValue(query, 'inStock') === 'true',
  onSale: queryValue(query, 'onSale') === 'true',
})

export const filtersToQuery = (f: Filters): QueryPatch => ({
  brand: f.brands.length ? f.brands.join(',') : undefined,
  minPrice: f.price[0] > 0 ? String(f.price[0]) : undefined,
  maxPrice: f.price[1] < MAX_PRICE ? String(f.price[1]) : undefined,
  minRating: f.minRating ? String(f.minRating) : undefined,
  inStock: f.inStock ? 'true' : undefined,
  onSale: f.onSale ? 'true' : undefined,
})

/** Applies changes to the URL query and drops empty values, so the URL stays clean. */
export const mergeQuery = (current: Query, patch: QueryPatch, resetPage = true) => {
  const merged = { ...(current as Record<string, string>), ...patch }
  if (resetPage) delete merged.page
  return Object.fromEntries(Object.entries(merged).filter(([, v]) => v !== undefined && v !== ''))
}

export const countActiveFilters = (f: Filters) =>
  f.brands.length +
  (f.price[0] > 0 || f.price[1] < MAX_PRICE ? 1 : 0) +
  (f.minRating ? 1 : 0) +
  (f.inStock ? 1 : 0) +
  (f.onSale ? 1 : 0)
