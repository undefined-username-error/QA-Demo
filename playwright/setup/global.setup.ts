import { expect, test as setup } from '../fixtures';
import { createApi } from '../api/clients';
import { authFiles } from '../config/auth-files';
import { admin, customer } from '../data/users';

const accounts = [
  { name: 'admin', credentials: admin, file: authFiles.admin },
  { name: 'customer', credentials: customer, file: authFiles.customer },
];

for (const { name, credentials, file } of accounts) {
  setup(`log in as ${name}`, async ({ request }) => {
    const { user } = await createApi(request).auth.login(credentials);
    expect(user.email).toBe(credentials.email);
    await request.storageState({ path: file });
  });
}
