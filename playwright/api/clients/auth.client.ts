import { successSchema } from '../schemas/common.schema';
import { loginSchema, userSchema } from '../schemas/user.schema';
import { BaseClient } from './base.client';

export interface Credentials {
  email: string;
  password: string;
}

export interface NewUser extends Credentials {
  firstName: string;
  lastName: string;
}

export class AuthClient extends BaseClient {
  login = ({ email, password }: Credentials) =>
    this.call('POST', '/api/auth/login', loginSchema, { data: { email, password } });

  register = (user: NewUser) => this.call('POST', '/api/auth/register', loginSchema, { data: user });

  me = () => this.call('GET', '/api/auth/me', userSchema);

  logout = () => this.call('POST', '/api/auth/logout', successSchema);
}
