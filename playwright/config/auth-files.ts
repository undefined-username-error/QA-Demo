import { fileURLToPath } from 'node:url';

const file = (name: string) => fileURLToPath(new URL(`../.auth/${name}.json`, import.meta.url));

/** Saved sessions, written by setup/global.setup.ts. Ignored by git. */
export const authFiles = { admin: file('admin'), customer: file('customer') };
