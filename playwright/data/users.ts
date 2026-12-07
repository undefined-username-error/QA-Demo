import { env } from '../config/env';

/** The seed accounts. Shared by all tests, so tests must not change them. */
export const { admin, customer, locked } = env.users;

export const WRONG_PASSWORD = 'Wrong-Password-1';
