import * as h3 from 'h3';
import * as dbUtils from '../../server/utils/db';
import * as orderUtils from '../../server/utils/orders';
import * as pricingUtils from '../../server/utils/pricing';
import * as schemaUtils from '../../server/utils/schemas';
import * as seedUtils from '../../server/utils/seed';
import * as sharedCard from '../../shared/utils/card';
import * as sharedOrders from '../../shared/utils/orders';
import * as sharedPricing from '../../shared/utils/pricing';

// Nitro auto-imports h3 and everything in server/utils and shared/utils. Vitest does not, so the same names are made global here.
Object.assign(
  globalThis,
  h3,
  dbUtils,
  orderUtils,
  pricingUtils,
  schemaUtils,
  seedUtils,
  sharedCard,
  sharedOrders,
  sharedPricing,
);
