const { test, expect } = require('@playwright/test');

const API_BASE = 'https://api-preprod.campuspe.com/api';

test.describe('05 - API Validation & Security Headers', () => {
  test('TC-API-01: GET /api/auth/me returns 200 with null user when unauthenticated', async ({ request }) => {
    const res = await request.get(`${API_BASE}/auth/me`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toEqual({ data: { user: null } });

    // Verify security & rate-limit headers
    const headers = res.headers();
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['strict-transport-security']).toContain('max-age=');
    expect(headers['ratelimit']).toBeTruthy();
  });

  test('TC-API-02: POST /api/auth/login rejects empty payload with 400 VALIDATION_ERROR', async ({ request }) => {
    const res = await request.post(`${API_BASE}/auth/login`, { data: {} });
    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(body.error.code).toBe('VALIDATION_ERROR');
    expect(Array.isArray(body.error.details)).toBe(true);
  });

  test('TC-API-03: POST /api/auth/login rejects invalid email format with 400 VALIDATION_ERROR', async ({ request }) => {
    const res = await request.post(`${API_BASE}/auth/login`, {
      data: { email: 'not-an-email', password: 'Password123!' },
    });
    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(body.error.code).toBe('VALIDATION_ERROR');
    expect(body.error.message).toContain('valid email');
  });

  test('TC-API-04: POST /api/auth/login rejects wrong credentials with 401 INVALID_CREDENTIALS', async ({ request }) => {
    const res = await request.post(`${API_BASE}/auth/login`, {
      data: { email: 'qa-nonexistent@campuspe.test', password: 'WrongPassword123!' },
    });
    expect(res.status()).toBe(401);
    const body = await res.json();
    expect(body.error.code).toBe('INVALID_CREDENTIALS');
  });

  test('TC-API-05: Frontend security headers check on preprod-5927.campuspe.com', async ({ request }) => {
    const res = await request.get('https://preprod-5927.campuspe.com/');
    expect(res.status()).toBe(200);
    const headers = res.headers();
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['strict-transport-security']).toContain('max-age=');
    expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
  });
});
