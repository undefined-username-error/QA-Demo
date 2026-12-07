import { healthSchema, resetSchema } from '../schemas/common.schema';
import { BaseClient } from './base.client';

export class SystemClient extends BaseClient {
  health = () => this.call('GET', '/api/health', healthSchema);

  /** Restores the seed data and logs everyone out. Only the setup project may call this. */
  reset = () => this.call('POST', '/api/test/reset', resetSchema);
}
