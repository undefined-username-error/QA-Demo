import type { APIRequestContext } from '@playwright/test';
import type { z } from 'zod';
import { errorSchema, type ErrorBody } from '../schemas/common.schema';

/** Thrown for every response outside 2xx, so a failed call never passes unnoticed. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly body: ErrorBody,
    call: string,
  ) {
    super(`${call} failed with ${status}: ${body.message}`);
    this.name = 'ApiError';
  }

  /** Field names from a 422 or 400 response. */
  get fields() {
    return this.body.data?.errors.map((e) => e.field) ?? [];
  }
}

interface CallOptions {
  data?: unknown;
  params?: Record<string, string | number | boolean>;
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/** Sends requests with an optional bearer token and checks each response against its contract. */
export abstract class BaseClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly token?: string,
  ) {}

  protected async call<T extends z.ZodType>(
    method: Method,
    path: string,
    schema: T,
    options?: CallOptions,
  ): Promise<z.infer<T>> {
    const response = await this.send(method, path, options);
    return schema.parse(await response.json());
  }

  /** For endpoints that answer without a body. */
  protected async callEmpty(method: Method, path: string, options?: CallOptions) {
    await this.send(method, path, options);
  }

  private async send(method: Method, path: string, { data, params }: CallOptions = {}) {
    const response = await this.request.fetch(path, {
      method,
      data,
      params,
      headers: this.token ? { Authorization: `Bearer ${this.token}` } : undefined,
    });
    if (!response.ok()) {
      throw new ApiError(response.status(), errorSchema.parse(await response.json()), `${method} ${path}`);
    }
    return response;
  }
}
