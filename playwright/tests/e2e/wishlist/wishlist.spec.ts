import { expect, test } from '../../../fixtures';

test.describe('Wishlist', { tag: '@regression' }, () => {
  test(
    'saves a product from its card',
    { tag: ['@smoke', '@critical'] },
    async ({ page, newCustomer, createProduct, catalogPage, wishlistPage }) => {
      const product = await createProduct();

      await test.step('Press the heart on the product card', async () => {
        await catalogPage.gotoWith({ search: product.name });
        await catalogPage.card(product.id).toggleWishlist();
      });

      await test.step('Check the message and the counter', async () => {
        await expect(catalogPage.toast.message).toContainText(`${product.name} added to wishlist`);
        await expect(catalogPage.header.wishlistBadge).toHaveText('1');
        // The heart does not open the product
        await expect(page).not.toHaveURL(/products/);
      });

      await test.step('Check the wishlist', async () => {
        await catalogPage.header.openWishlist();
        await expect(wishlistPage.names).toHaveText([product.name]);
        expect((await newCustomer.api.wishlist.get()).itemCount).toBe(1);
      });
    },
  );

  test(
    'remembers a product saved on its page',
    { tag: '@critical' },
    async ({ page, newCustomer, createProduct, productPage }) => {
      const product = await createProduct();

      await test.step('Press the heart on the product page', async () => {
        await productPage.gotoProduct(product.id);
        await expect(productPage.wishlistButton).toHaveAccessibleName(`Add ${product.name} to wishlist`);
        await productPage.toggleWishlist();
        await expect(productPage.wishlistButton).toHaveAccessibleName(`Remove ${product.name} from wishlist`);
      });

      await test.step('Check that it is still saved after a reload', async () => {
        await page.reload();
        await expect(productPage.wishlistButton).toHaveAccessibleName(`Remove ${product.name} from wishlist`);
        expect((await newCustomer.api.wishlist.get()).items.map((p) => p.id)).toEqual([product.id]);
      });
    },
  );

  test('removes a product', async ({ newCustomer, createProduct, wishlistPage }) => {
    const [kept, removed] = [await createProduct(), await createProduct()];

    await test.step('Save two products', async () => {
      await newCustomer.api.wishlist.add(kept.id);
      await newCustomer.api.wishlist.add(removed.id);
      await wishlistPage.goto();
      await expect(wishlistPage.count).toHaveText('2 products');
    });

    await test.step('Remove one with its heart', async () => {
      await wishlistPage.card(removed.id).toggleWishlist();
    });

    await test.step('Check that only the other one is left', async () => {
      await expect(wishlistPage.names).toHaveText([kept.name]);
      await expect(wishlistPage.count).toHaveText('1 product');
      await expect(wishlistPage.header.wishlistBadge).toHaveText('1');
    });
  });

  test('adds a saved product to the cart and keeps it', async ({ newCustomer, createProduct, wishlistPage }) => {
    const product = await createProduct();
    await newCustomer.api.wishlist.add(product.id);
    await wishlistPage.goto();
    await wishlistPage.card(product.id).addToCart();

    await expect(wishlistPage.header.cartBadge).toHaveText('1');
    await expect(wishlistPage.names).toHaveText([product.name]);
  });

  test('opens a saved product', async ({ newCustomer, createProduct, wishlistPage, productPage }) => {
    const product = await createProduct();
    await newCustomer.api.wishlist.add(product.id);
    await wishlistPage.goto();
    await wishlistPage.card(product.id).open();

    await expect(productPage.name).toHaveText(product.name);
  });

  test('is empty at first', async ({ newCustomer, wishlistPage, catalogPage }) => {
    expect(newCustomer.user.role).toBe('customer');
    await wishlistPage.goto();

    await expect(wishlistPage.empty).toContainText('Your wishlist is empty');
    await wishlistPage.browseShop();
    await expect(catalogPage.grid).toBeVisible();
  });

  test('opens from the account menu', async ({ newCustomer, catalogPage, wishlistPage }) => {
    expect(newCustomer.user.role).toBe('customer');
    await catalogPage.goto();
    await catalogPage.header.openMenuItem('wishlist');

    await expect(wishlistPage.title).toBeVisible();
  });

  test('needs a login', async ({ page, loginPage }) => {
    await page.goto('/wishlist');

    await expect(loginPage.form).toBeVisible();
    await expect(page).toHaveURL('/login?redirect=/wishlist');
  });
});
