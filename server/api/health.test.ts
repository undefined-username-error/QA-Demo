import { describe, expect, it } from 'vitest';
import { request } from '../../test-utils/server/api';

describe('GET /api/health', () => {
  it('reports that the API is up', async () => {
    const res = await request<{ status: string; uptimeSeconds: number; timestamp: string }>('get', '/api/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.uptimeSeconds).toBeGreaterThanOrEqual(0);
    expect(Number.isNaN(Date.parse(res.body.timestamp))).toBe(false);
  });
});

describe('unknown routes', () => {
  it('returns a JSON 404', async () => {
    const res = await request('get', '/api/nope');

    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Route GET /api/nope does not exist.');
  });
});
