import type { NewUser } from '../../api/clients/auth.client';
import { uniqueId } from '../../utils/helpers';

export const aUser = (overrides: Partial<NewUser> = {}): NewUser => ({
  firstName: 'Taylor',
  lastName: 'Tester',
  email: `user-${uniqueId()}@example.com`,
  password: 'Password123!',
  ...overrides,
});
