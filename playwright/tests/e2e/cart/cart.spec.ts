import { expect, test } from '../../../fixtures';

test.describe('Cart', { tag: '@regression' }, () => {
  test(
    'adds a product from its card',
    { tag: ['@smoke', '@critical'] },
    async ({ newCustomer, createProduct, catalogPage, cartPage }) => {
      const product = await createProduct();

      await test.step('Add the product from its card', async () => {
        await catalogPage.gotoWith({ search: product.name });
        await catalogPage.card(product.id).addToCart();
      });

      await test.step('Check the message and the counter', async () => {
        await expect(catalogPage.toast.message).toContainText(`${product.name} added to cart`);
        await expect(catalogPage.header.cartBadge).toHaveText('1');
      });

      await test.step('Check the cart', async () => {
        await catalogPage.header.openCart();
        await expect(cartPage.item(product.id)).toContainText(product.name);
        expect((await newCustomer.api.cart.get()).itemCount).toBe(1);
      });
    },
  );

  test('adds several from the product page', async ({ newCustomer, createProduct, productPage }) => {
    const product = await createProduct();
    await productPage.gotoProduct(product.id);
    await productPage.setQuantity(3);
    await productPage.addToCart();

    await expect(productPage.header.cartBadge).toHaveText('3');
    expect((await newCustomer.api.cart.get()).itemCount).toBe(3);
  });

  test(
    'updates the totals with the quantity',
    { tag: '@critical' },
    async ({ newCustomer, createProduct, cartPage }) => {
      const product = await createProduct({ price: 40 });

      await test.step('Check the totals for two items', async () => {
        await newCustomer.api.cart.add(product.id, 2);
        await cartPage.goto();

        await expect(cartPage.subtotal).toHavePrice(80);
        await expect(cartPage.shipping).toHavePrice(9.99);
        await expect(cartPage.total).toHavePrice(89.99);
        await expect(cartPage.freeShippingHint).toContainText('Add $20.00 more');
      });

      await test.step('Change the quantity to three', async () => {
        await cartPage.setQuantity(product.id, 3);
      });

      await test.step('Check that shipping is now free', async () => {
        await expect(cartPage.itemTotal(product.id)).toHavePrice(120);
        await expect(cartPage.shipping).toHaveText('Free');
        await expect(cartPage.total).toHavePrice(120);
        await expect(cartPage.freeShippingHint).toBeHidden();
      });
    },
  );

  test('removes a product', async ({ newCustomer, createProduct, cartPage }) => {
    const [kept, removed] = [await createProduct(), await createProduct()];
    await newCustomer.api.cart.add(kept.id);
    await newCustomer.api.cart.add(removed.id);
    await cartPage.goto();
    await cartPage.remove(removed.id);

    await expect(cartPage.item(removed.id)).toBeHidden();
    await expect(cartPage.item(kept.id)).toBeVisible();
  });

  test('is cleared only after a confirmation', async ({ newCustomer, createProduct, cartPage }) => {
    const product = await createProduct();
    await newCustomer.api.cart.add(product.id);
    await cartPage.goto();

    await test.step('Cancel the dialog', async () => {
      await cartPage.clear();
      await cartPage.clearDialog.cancel();
      await expect(cartPage.clearDialog.root).toBeHidden();
      await expect(cartPage.item(product.id)).toBeVisible();
    });

    await test.step('Confirm the dialog', async () => {
      await cartPage.clear();
      await cartPage.clearDialog.confirm();
      await expect(cartPage.empty).toContainText('Your cart is empty');
    });
  });

  test('leads to the checkout', { tag: '@smoke' }, async ({ newCustomer, createProduct, cartPage, checkoutPage }) => {
    await newCustomer.api.cart.add((await createProduct({ price: 40 })).id);
    await cartPage.goto();
    await cartPage.checkout();

    await expect(checkoutPage.subtotal).toHavePrice(40);
  });
});
