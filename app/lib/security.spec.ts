import { afterEach, describe, expect, it } from 'vitest';
import type { ActionFunctionArgs } from '@remix-run/node';
import { checkRateLimit, withSecurity } from './security';

const originalTrustProxyHeaders = process.env.CODERX_TRUST_PROXY_HEADERS;

afterEach(() => {
  if (originalTrustProxyHeaders === undefined) {
    delete process.env.CODERX_TRUST_PROXY_HEADERS;
  } else {
    process.env.CODERX_TRUST_PROXY_HEADERS = originalTrustProxyHeaders;
  }
});

describe('API rate limiting', () => {
  it('applies the most specific endpoint rule', () => {
    process.env.CODERX_TRUST_PROXY_HEADERS = 'true';
    const request = new Request('http://localhost/api/llmcall', {
      headers: { 'x-forwarded-for': `192.0.2.${Math.floor(Math.random() * 200) + 1}` },
    });

    for (let requestNumber = 0; requestNumber < 10; requestNumber++) {
      expect(checkRateLimit(request, '/api/llmcall').allowed).toBe(true);
    }

    expect(checkRateLimit(request, '/api/llmcall').allowed).toBe(false);
  });

  it('ignores forwarded IP headers unless a trusted proxy is configured', () => {
    delete process.env.CODERX_TRUST_PROXY_HEADERS;
    const endpoint = `/api/rate-limit-test-${Math.random()}`;

    for (let requestNumber = 0; requestNumber < 100; requestNumber++) {
      const request = new Request(`http://localhost${endpoint}`, {
        headers: { 'x-forwarded-for': `192.0.2.${(requestNumber % 200) + 1}` },
      });
      expect(checkRateLimit(request, endpoint).allowed).toBe(true);
    }

    const spoofedRequest = new Request(`http://localhost${endpoint}`, {
      headers: { 'x-forwarded-for': '198.51.100.250' },
    });
    expect(checkRateLimit(spoofedRequest, endpoint).allowed).toBe(false);
  });

  it('rejects cross-origin state-changing requests', async () => {
    let handlerCalled = false;
    const action = withSecurity(
      async (_args: ActionFunctionArgs) => {
        handlerCalled = true;
        return new Response('ok');
      },
      { allowedMethods: ['POST'], rateLimit: false },
    );

    const response = await action({
      request: new Request('https://coderx.example/api/test', {
        method: 'POST',
        headers: { Origin: 'https://attacker.example', 'Sec-Fetch-Site': 'cross-site' },
      }),
      params: {},
      context: {},
    });

    expect(response.status).toBe(403);
    expect(handlerCalled).toBe(false);
  });

  it('allows same-origin state-changing requests', async () => {
    const action = withSecurity(async () => new Response('ok'), {
      allowedMethods: ['POST'],
      rateLimit: false,
    });
    const response = await action({
      request: new Request('https://coderx.example/api/test', {
        method: 'POST',
        headers: { Origin: 'https://coderx.example', 'Sec-Fetch-Site': 'same-origin' },
      }),
      params: {},
      context: {},
    });

    expect(response.status).toBe(200);
  });
});
