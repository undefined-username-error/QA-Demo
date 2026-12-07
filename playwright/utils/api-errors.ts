import { expect } from '@playwright/test';
import { ApiError } from '../api/clients';

/** Checks that a call fails with the given status and returns the error for further checks. */
export const expectApiError = async (call: Promise<unknown>, status: number) => {
  const error = await call.then(
    () => undefined,
    (e: unknown) => e,
  );
  expect(error, `expected a ${status} error`).toBeInstanceOf(ApiError);
  expect((error as ApiError).status).toBe(status);
  return error as ApiError;
};
