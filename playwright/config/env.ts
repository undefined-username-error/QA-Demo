import 'dotenv/config';

/** Reads a required variable from the environment (.env locally, secrets in CI). */
const required = (name: string): string => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}. Copy .env.example to .env.`);
  return value;
};

export const env = {
  baseUrl: process.env.BASE_URL ?? `http://localhost:${process.env.PORT ?? 3000}`,
  users: {
    customer: { email: required('CUSTOMER_EMAIL'), password: required('CUSTOMER_PASSWORD') },
    admin: { email: required('ADMIN_EMAIL'), password: required('ADMIN_PASSWORD') },
    locked: { email: required('LOCKED_EMAIL'), password: required('LOCKED_PASSWORD') },
  },
} as const;
