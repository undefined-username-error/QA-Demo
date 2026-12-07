import type { Address } from '../../api/schemas/common.schema';

export const anAddress = (overrides: Partial<Address> = {}): Address => ({
  fullName: 'Taylor Tester',
  street: '1 Automation Avenue',
  city: 'Testville',
  zip: '10001',
  country: 'United States',
  phone: '+1 555 0142',
  ...overrides,
});
