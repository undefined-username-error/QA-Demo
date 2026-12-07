import { expect, test as setup } from '../fixtures';

setup('reset the data', async ({ guestApi }) => {
  const { success } = await guestApi.system.reset();

  expect(success).toBe(true);
});
