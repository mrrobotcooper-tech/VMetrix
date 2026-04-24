/**
 * k6 Load Test — DummyJSON (escalable a la API real)
 *
 * Objetivo:
 *   Simular carga sostenida con ramp-up para validar el SLO de p95 < 800ms
 *   en endpoints críticos durante un ciclo de uso típico.
 *
 * Ejecución:
 *   npm run perf:load
 *   # output JSON para CI:
 *   k6 run --out json=reports/perf/load.json docs/performance/load.js
 *
 * Pipeline esperado (~5 min):
 *   - 30s ramp-up a 5 VUs (calentamiento)
 *   - 3 min sostenidos a 20 VUs (carga objetivo)
 *   - 30s ramp-down a 0
 *
 * Documentación: docs/performance/STRATEGY.md
 */

import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Trend } from 'k6/metrics';

const BASE_URL = __ENV.BASE_URL || 'https://dummyjson.com';

const trendListProducts = new Trend('list_products_p95', true);

export const options = {
  scenarios: {
    typical_user_journey: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: 5 },
        { duration: '3m', target: 20 },
        { duration: '30s', target: 0 },
      ],
      gracefulRampDown: '15s',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.005'],
    http_req_duration: ['p(95)<800', 'p(99)<1500'],
    'http_req_duration{endpoint:list_products}': ['p(95)<500'],
    'http_req_duration{endpoint:get_product}': ['p(95)<400'],
    list_products_p95: ['p(95)<500'],
  },
  summaryTrendStats: ['avg', 'min', 'med', 'p(95)', 'p(99)', 'max'],
};

export default function () {
  group('User journey: browse → detail → add', () => {
    const list = http.get(`${BASE_URL}/products?limit=20&skip=0`, {
      tags: { endpoint: 'list_products' },
    });
    trendListProducts.add(list.timings.duration);
    check(list, { 'list 200': (r) => r.status === 200 });

    sleep(Math.random() * 2 + 1);

    const id = Math.floor(Math.random() * 100) + 1;
    const detail = http.get(`${BASE_URL}/products/${id}`, {
      tags: { endpoint: 'get_product' },
    });
    check(detail, { 'detail 200': (r) => r.status === 200 });

    sleep(Math.random() * 1 + 0.5);

    const create = http.post(
      `${BASE_URL}/products/add`,
      JSON.stringify({ title: `load-${Date.now()}-${__VU}`, price: 9.99 }),
      {
        headers: { 'Content-Type': 'application/json' },
        tags: { endpoint: 'create_product' },
      },
    );
    check(create, { 'create 201': (r) => r.status === 201 });
  });

  sleep(1);
}
