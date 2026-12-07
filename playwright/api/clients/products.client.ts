import {
  categoriesSchema,
  productDetailSchema,
  productListSchema,
  productSchema,
  reviewSchema,
  type Product,
} from '../schemas/product.schema';
import { BaseClient } from './base.client';

export type NewProduct = Pick<Product, 'name' | 'brand' | 'category' | 'price' | 'stock' | 'description'> &
  Partial<Pick<Product, 'discount' | 'tags' | 'featured' | 'color' | 'specs'>>;

export class ProductsClient extends BaseClient {
  list = (params: Record<string, string | number | boolean> = {}) =>
    this.call('GET', '/api/products', productListSchema, { params });

  get = (id: number) => this.call('GET', `/api/products/${id}`, productDetailSchema);

  categories = () => this.call('GET', '/api/categories', categoriesSchema);

  create = (product: NewProduct) => this.call('POST', '/api/products', productSchema, { data: product });

  update = (id: number, changes: Partial<NewProduct>) =>
    this.call('PUT', `/api/products/${id}`, productSchema, { data: changes });

  delete = (id: number) => this.callEmpty('DELETE', `/api/products/${id}`);

  review = (id: number, review: { rating: number; comment: string }) =>
    this.call('POST', `/api/products/${id}/reviews`, reviewSchema, { data: review });
}
