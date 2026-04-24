/**
 * k6 Smoke Test — DummyJSON (proxy del API DummyJSON, sustituible por la API real)
 *
 * Objetivo:
 *   Verificar en <1 minuto que los 4 endpoints críticos responden
 *   dentro de los SLOs mínimos antes de seguir con tests más pesados.
 *
 * Cómo ejecutar:
 *   npm run perf:smoke
 *   # o directamente:
 *   k6 run docs/performance/smoke.js
 *
 *   # con override de URL base:
 *   k6 run -e BASE_URL=https://otra.api.com docs/performance/smoke.js
 *
 *   # con output JSON para CI:
 *   k6 run --out json=reports/perf/smoke.json docs/performance/smoke.js
 *
 * Documentación: docs/performance/STRATEGY.md
 */

import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Counter, Trend } from 'k6/metrics';

// --- Configuración ---
const BASE_URL = __ENV.BASE_URL || 'https://dummyjson.com';
const VALID_USER = __ENV.VALID_USER || 'emilys';
const VALID_PASS = __ENV.VALID_PASS || 'emilyspass';

// --- Métricas custom ---
const loginErrors = new Counter('login_errors');
const productListLatency = new Trend('product_list_latency_ms');

export const options = {
  vus: 2,
  duration: '30s',
  // Thresholds = SLOs declarados en STRATEGY.md
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<800'],
    'http_req_duration{endpoint:login}': ['p(95)<800'],
    'http_req_duration{endpoint:list_products}': ['p(95)<500'],
    'http_req_duration{endpoint:get_product}': ['p(95)<400'],
    'http_req_duration{endpoint:create_product}': ['p(95)<1000'],
    login_errors: ['count<5'],
  },
  summaryTrendStats: ['avg', 'min', 'med', 'p(95)', 'p(99)', 'max'],
};

export default function () {
  group('1. Auth — POST /auth/login', () => {
    const res = http.post(
      `${BASE_URL}/auth/login`,
      JSON.stringify({ username: VALID_USER, password: VALID_PASS, expiresInMins: 30 }),
      {
        headers: { 'Content-Type': 'application/json' },
        tags: { endpoint: 'login' },
      },
    );
    const ok = check(res, {
      'login: status 200': (r) => r.status === 200,
      'login: returns accessToken': (r) => !!r.json('accessToken'),
    });
    if (!ok) loginErrors.add(1);
  });

  group('2. Products — GET /products?limit=10', () => {
    const res = http.get(`${BASE_URL}/products?limit=10&skip=0`, {
      tags: { endpoint: 'list_products' },
    });
    productListLatency.add(res.timings.duration);
    check(res, {
      'list: status 200': (r) => r.status === 200,
      'list: payload completo': (r) => {
        const body = r.json();
        return Array.isArray(body.products) && body.products.length === 10;
      },
    });
  });

  group('3. Products — GET /products/:id', () => {
    const productId = Math.floor(Math.random() * 100) + 1;
    const res = http.get(`${BASE_URL}/products/${productId}`, {
      tags: { endpoint: 'get_product' },
    });
    check(res, {
      'detail: status 200': (r) => r.status === 200,
      'detail: id coincide': (r) => r.json('id') === productId,
    });
  });

  group('4. Products — POST /products/add', () => {
    const res = http.post(
      `${BASE_URL}/products/add`,
      JSON.stringify({
        title: `k6-smoke-${Date.now()}`,
        price: 10,
        category: 'smartphones',
      }),
      {
        headers: { 'Content-Type': 'application/json' },
        tags: { endpoint: 'create_product' },
      },
    );
    check(res, {
      'create: status 201': (r) => r.status === 201,
      'create: returns id': (r) => Number(r.json('id')) > 0,
    });
  });

  sleep(1);
}

export function handleSummary(data) {
  // El path del summary se mantiene relativo al cwd. La carpeta `reports/perf/`
  // se crea desde el script npm (`mkdir -p reports/perf && k6 run ...`).
  return {
    stdout: textSummary(data),
    'reports/perf/smoke-summary.json': JSON.stringify(data, null, 2),
  };
}

function textSummary(data) {
  const m = data.metrics;
  const get = (name, stat) => (m[name] && m[name].values && m[name].values[stat]) ?? 0;
  return `
========================================================
  VMetrix QA Challenge — k6 Smoke Test Summary
========================================================
  VUs (max)                : ${get('vus_max', 'value')}
  Iterations               : ${get('iterations', 'count')}
  HTTP failed (rate)       : ${(get('http_req_failed', 'rate') * 100).toFixed(2)}%

  http_req_duration
    avg                    : ${get('http_req_duration', 'avg').toFixed(2)} ms
    p(95)                  : ${get('http_req_duration', 'p(95)').toFixed(2)} ms
    p(99)                  : ${get('http_req_duration', 'p(99)').toFixed(2)} ms
    max                    : ${get('http_req_duration', 'max').toFixed(2)} ms

  product_list_latency_ms
    p(95)                  : ${get('product_list_latency_ms', 'p(95)').toFixed(2)} ms

  login_errors             : ${get('login_errors', 'count')}
========================================================
`;
}
