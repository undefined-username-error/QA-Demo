import { anOrder } from '../../../data/builders';
import { expect, test } from '../../../fixtures';
import type { Account } from '../../../fixtures/api.fixture';

const placeOrder = async ({ api }: Account, productId: number) => {
  await api.cart.add(productId);
  return api.orders.create(anOrder());
};

test.describe('Orders in the profile', { tag: '@regression' }, () => {
  test(
    'lists the orders and the total',
    { tag: ['@smoke', '@critical'] },
    async ({ newCustomer, createProduct, profilePage }) => {
      const order = await placeOrder(newCustomer, (await createProduct()).id);
      await profilePage.gotoTab('orders');

      await expect(profilePage.orderCount).toHaveText('1');
      await expect(profilePage.totalSpent).toHavePrice(order.total);
      await expect(profilePage.orders.row(order.id)).toContainText('paid');
    },
  );

  test('searches the orders', async ({ newCustomer, createProduct, profilePage }) => {
    const [first, second] = await test.step('Place two orders', async () => {
      const { id: productId } = await createProduct();
      return [await placeOrder(newCustomer, productId), await placeOrder(newCustomer, productId)];
    });

    await test.step('Search for the second order', async () => {
      await profilePage.gotoTab('orders');
      await profilePage.searchOrders(second.id);
    });

    await test.step('Check that only it is shown', async () => {
      await expect(profilePage.orders.row(second.id)).toBeVisible();
      await expect(profilePage.orders.row(first.id)).toBeHidden();
    });
  });

  test('cancels an order', { tag: '@critical' }, async ({ newCustomer, createProduct, orderPage }) => {
    const order = await test.step('Place an order', async () => placeOrder(newCustomer, (await createProduct()).id));

    await test.step('Cancel it on its page', async () => {
      await orderPage.gotoOrder(order.id);
      await orderPage.cancel();
      await orderPage.cancelDialog.confirm();
    });

    await test.step('Check that it is cancelled', async () => {
      await expect(orderPage.status).toHaveText('cancelled');
      await expect(orderPage.cancelButton).toBeHidden();
    });
  });

  test(
    'hides the order of another customer',
    { tag: '@critical' },
    async ({ newCustomer, createAccount, createProduct, orderPage }) => {
      const stranger = await createAccount();
      expect(stranger.user.id).not.toBe(newCustomer.user.id);
      const order = await placeOrder(stranger, (await createProduct()).id);
      await orderPage.gotoOrder(order.id);

      await expect(orderPage.notFound).toContainText('Order not found');
    },
  );
});
