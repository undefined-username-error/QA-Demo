import { wishlistSchema } from '../schemas/wishlist.schema';
import { BaseClient } from './base.client';

export class WishlistClient extends BaseClient {
  get = () => this.call('GET', '/api/wishlist', wishlistSchema);

  add = (productId: number) => this.call('POST', '/api/wishlist/items', wishlistSchema, { data: { productId } });

  remove = (productId: number) => this.call('DELETE', `/api/wishlist/items/${productId}`, wishlistSchema);
}
