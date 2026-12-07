import { aPayment, anAddress, anOrder } from '../../data/builders';
import { seedProducts } from '../../data/products';
import { asAdmin, asCustomer, expect, test } from '../../fixtures';
import { expectAccessible } from '../../utils/a11y';

for (const theme of ['light', 'dark'] as const) {
  test.describe(`Accessibility, ${theme} theme`, { tag: '@regression' }, () => {
    // axe checks every element on the page, which takes a while
    test.slow();
    test.use({ colorTheme: theme });

    test('login', { tag: '@smoke' }, async ({ page, loginPage }) => {
      await loginPage.goto();
      await expectAccessible(page);
    });

    test('login with errors', async ({ page, loginPage }) => {
      await loginPage.goto();
      await loginPage.submit();
      await expect(loginPage.emailField).toContainText('Email is required');
      await expectAccessible(page);
    });

    test('registration', async ({ page, registerPage }) => {
      await registerPage.goto();
      await expectAccessible(page);
    });

    test.describe('as a customer', () => {
      test.use(asCustomer);

      test('catalog', { tag: '@smoke' }, async ({ page, catalogPage }) => {
        await catalogPage.goto();
        await expectAccessible(page);
      });

      test('catalog without results', async ({ page, catalogPage }) => {
        await catalogPage.gotoWith({ search: 'no such product' });
        await expectAccessible(page);
      });

      test('catalog filters', async ({ page, catalogPage }) => {
        await catalogPage.goto();
        await catalogPage.showFilters();
        await expectAccessible(page);
      });

      test('side menu', async ({ page, isMobile, catalogPage }) => {
        test.skip(!isMobile, 'Only phones have the side menu');
        await catalogPage.goto();
        await catalogPage.header.openDrawer();
        await expectAccessible(page);
      });

      test('account menu', async ({ page, catalogPage }) => {
        await catalogPage.goto();
        await catalogPage.header.openAccountMenu();
        await expectAccessible(page);
      });

      test('product', async ({ page, productPage }) => {
        await productPage.gotoProduct(seedProducts.laptop.id);
        await expectAccessible(page);
      });

      test('product that is out of stock', async ({ page, productPage }) => {
        await productPage.gotoProduct(seedProducts.outOfStock.id);
        await expectAccessible(page);
      });

      test('product reviews', async ({ page, productPage }) => {
        await productPage.gotoProduct(seedProducts.laptop.id);
        await productPage.openReviews();
        await expect(productPage.reviewItems.first()).toBeVisible();
        await expectAccessible(page);
      });

      test('empty cart', async ({ page, cartPage }) => {
        await cartPage.goto();
        await expectAccessible(page);
      });

      test('empty wishlist', async ({ page, wishlistPage }) => {
        await wishlistPage.goto();
        await expectAccessible(page);
      });

      test('profile', async ({ page, profilePage }) => {
        await profilePage.goto();
        await expectAccessible(page);
      });

      test('password form', async ({ page, profilePage }) => {
        await profilePage.gotoTab('security');
        await expectAccessible(page);
      });

      test('access denied', async ({ page, errorPage }) => {
        await errorPage.gotoPath('/admin');
        await expect(errorPage.content).toBeVisible();
        await expectAccessible(page);
      });
    });

    test.describe('with a cart or an order', () => {
      test('cart', async ({ page, newCustomer, createProduct, cartPage }) => {
        const product = await createProduct();
        await newCustomer.api.cart.add(product.id);
        await cartPage.goto();
        await expect(cartPage.item(product.id)).toBeVisible();
        await expectAccessible(page);
      });

      test('wishlist', async ({ page, newCustomer, createProduct, wishlistPage }) => {
        const product = await createProduct();
        await newCustomer.api.wishlist.add(product.id);
        await wishlistPage.goto();
        await expect(wishlistPage.card(product.id).root).toBeVisible();
        await expect(wishlistPage.header.wishlistBadge).toHaveText('1');
        await expectAccessible(page);
      });

      test('checkout', async ({ page, newCustomer, createProduct, checkoutPage }) => {
        await newCustomer.api.cart.add((await createProduct()).id);
        await checkoutPage.goto();
        await expectAccessible(page);
      });

      test('checkout steps', async ({ page, newCustomer, createProduct, checkoutPage }) => {
        await newCustomer.api.cart.add((await createProduct()).id);
        await checkoutPage.goto();
        await checkoutPage.fillAddress(anAddress());
        await expectAccessible(page);
        await checkoutPage.chooseDelivery('standard');
        await expectAccessible(page);
        await checkoutPage.fillPayment(aPayment());
        await expect(checkoutPage.placeOrderButton).toBeVisible();
        await expectAccessible(page);
      });

      test('order', async ({ page, newCustomer, createProduct, orderPage }) => {
        await newCustomer.api.cart.add((await createProduct()).id);
        const order = await newCustomer.api.orders.create(anOrder());
        await orderPage.gotoOrder(order.id);
        await expectAccessible(page);
      });

      test('list of orders', async ({ page, newCustomer, createProduct, profilePage }) => {
        await newCustomer.api.cart.add((await createProduct()).id);
        const order = await newCustomer.api.orders.create(anOrder());
        await profilePage.gotoTab('orders');
        await expect(profilePage.orders.row(order.id)).toBeVisible();
        await expectAccessible(page);
      });
    });

    test.describe('as an admin', () => {
      test.use(asAdmin);

      test('dashboard', async ({ page, adminProductsPage }) => {
        await adminProductsPage.goto();
        await expectAccessible(page);
      });

      test('product form', async ({ page, adminProductsPage }) => {
        await adminProductsPage.goto();
        await adminProductsPage.openCreate();
        await expectAccessible(page);
      });
    });
  });
}
