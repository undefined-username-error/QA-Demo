import type { APIRequestContext } from '@playwright/test';
import { AdminClient } from './admin.client';
import { AuthClient } from './auth.client';
import { CartClient } from './cart.client';
import { OrdersClient } from './orders.client';
import { ProductsClient } from './products.client';
import { ProfileClient } from './profile.client';
import { SystemClient } from './system.client';
import { WishlistClient } from './wishlist.client';

export { ApiError } from './base.client';

/** Every API client for one user. Without a token the calls are made as a guest. */
export const createApi = (request: APIRequestContext, token?: string) => ({
  admin: new AdminClient(request, token),
  auth: new AuthClient(request, token),
  cart: new CartClient(request, token),
  orders: new OrdersClient(request, token),
  products: new ProductsClient(request, token),
  profile: new ProfileClient(request, token),
  system: new SystemClient(request, token),
  wishlist: new WishlistClient(request, token),
});

export type Api = ReturnType<typeof createApi>;
