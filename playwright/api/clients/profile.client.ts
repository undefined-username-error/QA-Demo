import { successSchema } from '../schemas/common.schema';
import { userSchema, type User } from '../schemas/user.schema';
import { BaseClient } from './base.client';

export type ProfileChanges = Pick<User, 'firstName' | 'lastName'> &
  Partial<Pick<User, 'phone' | 'birthDate' | 'newsletter' | 'address'>>;

export class ProfileClient extends BaseClient {
  get = () => this.call('GET', '/api/profile', userSchema);

  update = (changes: ProfileChanges) => this.call('PUT', '/api/profile', userSchema, { data: changes });

  changePassword = (currentPassword: string, newPassword: string) =>
    this.call('PUT', '/api/profile/password', successSchema, { data: { currentPassword, newPassword } });
}
