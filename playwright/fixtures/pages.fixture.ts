import { test as base } from '@playwright/test';
import {
  AdminProductsPage,
  CartPage,
  CatalogPage,
  CheckoutPage,
  ErrorPage,
  LoginPage,
  OrderPage,
  ProductPage,
  ProfilePage,
  RegisterPage,
  WishlistPage,
} from '../pages';

export interface PageFixtures {
  adminProductsPage: AdminProductsPage;
  cartPage: CartPage;
  catalogPage: CatalogPage;
  checkoutPage: CheckoutPage;
  errorPage: ErrorPage;
  loginPage: LoginPage;
  orderPage: OrderPage;
  productPage: ProductPage;
  profilePage: ProfilePage;
  registerPage: RegisterPage;
  wishlistPage: WishlistPage;
}

export const pagesTest = base.extend<PageFixtures>({
  adminProductsPage: async ({ page }, use) => use(new AdminProductsPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  catalogPage: async ({ page }, use) => use(new CatalogPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  errorPage: async ({ page }, use) => use(new ErrorPage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  orderPage: async ({ page }, use) => use(new OrderPage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  profilePage: async ({ page }, use) => use(new ProfilePage(page)),
  registerPage: async ({ page }, use) => use(new RegisterPage(page)),
  wishlistPage: async ({ page }, use) => use(new WishlistPage(page)),
});
