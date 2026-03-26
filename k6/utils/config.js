// k6/utils/config.js
// ─────────────────────────────────────────────
// Shared config for the Uizard-inspired TaskFlow app
// ─────────────────────────────────────────────

export const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000'

export const DEMO_USER = {
  email: 'demo@taskflow.dev',
  password: 'demo1234',
}

export const THRESHOLDS = {
  browser_web_vital_lcp: ['p(95)<3000'],
  browser_web_vital_cls: ['p(95)<0.1'],
  checks: ['rate==1.0'],
  http_req_duration: ['p(95)<2000'],
}

export const SLEEP = {
  short: 0.5,
  medium: 1.5,
  long: 3,
}
