import { adminUsersSchema, userSchema } from '../schemas/user.schema';
import { BaseClient } from './base.client';

export class AdminClient extends BaseClient {
  users = () => this.call('GET', '/api/admin/users', adminUsersSchema);

  setLocked = (id: number, locked: boolean) =>
    this.call('PATCH', `/api/admin/users/${id}/lock`, userSchema, { data: { locked } });
}
