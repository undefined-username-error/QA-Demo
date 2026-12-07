/// <reference types="vite/client" />
import { createApp, createError, createRouter, send, setResponseStatus, toWebHandler, type EventHandler } from 'h3';
import { db, resetDb } from '../../server/utils/db';

type RouteModule = { default: EventHandler };
type Method = 'get' | 'post' | 'put' | 'patch' | 'delete';

const modules = import.meta.glob<RouteModule>(['../../server/api/**/*.ts', '!**/*.test.ts'], { eager: true });

/** Turns "products/[id]/index.get.ts" into { method: 'get', path: '/api/products/:id' }, like Nitro's file-based routing. */
const toRoute = (file: string) => {
  const match = /server\/api\/(.+)\.(get|post|put|patch|delete)\.ts$/.exec(file);
  if (!match) return undefined;
  const path = match[1]!
    .replace(/\/?index$/, '')
    .replace(/\[(\w+)\]/g, ':$1')
    .replace(/\/$/, '');
  return { path: `/api/${path}`, method: match[2] as Method };
};

const router = createRouter();
for (const [file, module] of Object.entries(modules)) {
  const route = toRoute(file);
  if (route) router[route.method](route.path, module.default);
  else if (file.endsWith('/api/[...].ts')) router.use('/api/**', module.default);
  else throw new Error(`No route mapping for ${file}`);
}

const app = createApp({
  // Same JSON shape as Nitro's error handler
  onError: async (error, event) => {
    const { statusCode, statusMessage, message, data, cause } = createError(error);
    if (statusCode === 500) console.error(cause ?? error);
    setResponseStatus(event, statusCode, statusMessage);
    await send(event, JSON.stringify({ error: true, statusCode, statusMessage, message, data }), 'application/json');
  },
});
app.use(router);
const handle = toWebHandler(app);

export interface ApiError {
  statusCode: number;
  statusMessage: string;
  message: string;
  data?: { errors: { field: string; message: string }[] };
}

export interface ApiResponse<T> {
  status: number;
  body: T;
  cookies: string[];
}

interface RequestOptions {
  token?: string;
  cookie?: string;
  body?: unknown;
}

/** Calls an API route in memory, without a running server. */
export const request = async <T = ApiError>(
  method: Method,
  path: string,
  { token, cookie, body }: RequestOptions = {},
): Promise<ApiResponse<T>> => {
  const headers = new Headers();
  if (token) headers.set('authorization', `Bearer ${token}`);
  if (cookie) headers.set('cookie', cookie);
  if (body !== undefined) headers.set('content-type', 'application/json');
  const response = await handle(
    new Request(`http://localhost${path}`, {
      method: method.toUpperCase(),
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
  );
  const text = await response.text();
  return {
    status: response.status,
    body: (text ? JSON.parse(text) : null) as T,
    cookies: response.headers.getSetCookie(),
  };
};

const tokenFor = (email: string) => {
  const user = db.users.find((u) => u.email === email);
  if (!user) throw new Error(`No seed user ${email}`);
  const token = `test-${user.role}-${user.id}`;
  db.sessions.set(token, user.id);
  return token;
};

/** Restores the seed data and logs in the demo accounts. */
export const freshApi = () => {
  resetDb();
  return { customer: tokenFor('customer@techstore.dev'), admin: tokenFor('admin@techstore.dev') };
};

/** Field names from a 422 response. */
export const invalidFields = (res: ApiResponse<ApiError>) => res.body.data?.errors.map((e) => e.field) ?? [];
