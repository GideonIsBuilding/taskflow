/**
 * k6/scripts/04-hybrid-load-test.js
 *
 * TEST: Hybrid Load Test (Protocol + Browser)
 * ─────────────────────────────────────────────
 * Runs two scenarios simultaneously:
 *
 *  PROTOCOL scenario (high VUs):
 *   - 50 VUs hit the API: login → GET tasks → POST task → PATCH task
 *   - Simulates real background server load
 *
 *  BROWSER scenario (low VUs):
 *   - 2 browser VUs do full UI journeys while API load runs
 *   - Measures real frontend experience under server stress
 *   - Captures Web Vitals degradation during traffic
 *
 * Target app: Uizard-inspired light theme
 *
 * Run:
 *   k6 run k6/scripts/04-hybrid-load-test.js
 */

import { browser } from 'k6/browser'
import { check, sleep, group } from 'k6'
import http from 'k6/http'
import { Trend, Rate } from 'k6/metrics'
import { BASE_URL, DEMO_USER, THRESHOLDS, SLEEP } from '../utils/config.js'
import { loginViaUI, goToBoard, screenshot } from '../utils/helpers.js'

const apiLoginTime      = new Trend('api_login_ms', true)
const apiTasksTime      = new Trend('api_tasks_ms', true)
const apiCreateTaskTime = new Trend('api_create_task_ms', true)
const browserSessionMs  = new Trend('browser_session_ms', true)
const apiSuccess        = new Rate('api_success_rate')
const browserSuccess    = new Rate('browser_success_rate')

export const options = {
  scenarios: {
    api_load: {
      executor: 'ramping-vus',
      startVUs: 5,
      stages: [
        { duration: '15s', target: 20 },
        { duration: '30s', target: 50 },
        { duration: '15s', target: 0 },
      ],
      exec: 'apiScenario',
    },
    browser_under_load: {
      executor: 'constant-vus',
      vus: 2,
      duration: '60s',
      options: { browser: { type: 'chromium' } },
      exec: 'browserScenario',
    },
  },
  thresholds: {
    api_login_ms:       ['p(95)<1000'],
    api_tasks_ms:       ['p(95)<800'],
    api_create_task_ms: ['p(95)<600'],
    api_success_rate:   ['rate>0.95'],
    http_req_failed:    ['rate<0.05'],
    browser_session_ms: ['p(95)<10000'],
    browser_success_rate: ['rate>0.85'],
    browser_web_vital_lcp: ['p(95)<4000'],
  },
}

// ── Protocol scenario ──────────────────────────
export function apiScenario() {
  const headers = { 'Content-Type': 'application/json' }
  let cookie = ''

  group('API: Login', () => {
    const start = Date.now()
    const res = http.post(
      `${BASE_URL}/api/auth/login`,
      JSON.stringify({ email: DEMO_USER.email, password: DEMO_USER.password }),
      { headers }
    )
    apiLoginTime.add(Date.now() - start)
    const ok = check(res, {
      'api: login status 200':     r => r.status === 200,
      'api: login returns user':   r => { try { return !!JSON.parse(r.body).user } catch { return false } },
    })
    apiSuccess.add(ok ? 1 : 0)
    cookie = (res.headers['Set-Cookie'] || '').split(';')[0]
  })

  sleep(SLEEP.short)

  group('API: Fetch Tasks', () => {
    const start = Date.now()
    const res = http.get(`${BASE_URL}/api/tasks`, {
      headers: { ...headers, Cookie: cookie },
    })
    apiTasksTime.add(Date.now() - start)
    const ok = check(res, {
      'api: tasks status 200':    r => r.status === 200,
      'api: tasks array present': r => { try { return Array.isArray(JSON.parse(r.body).tasks) } catch { return false } },
      'api: stats present':       r => { try { return !!JSON.parse(r.body).stats } catch { return false } },
    })
    apiSuccess.add(ok ? 1 : 0)
  })

  sleep(SLEEP.short)

  group('API: Create Task', () => {
    const start = Date.now()
    const res = http.post(
      `${BASE_URL}/api/tasks`,
      JSON.stringify({ title: `API task VU${__VU} ${Date.now()}`, priority: 'medium', status: 'todo' }),
      { headers: { ...headers, Cookie: cookie } }
    )
    apiCreateTaskTime.add(Date.now() - start)
    const ok = check(res, {
      'api: create task status 201': r => r.status === 201,
      'api: task id returned':       r => { try { return !!JSON.parse(r.body).task.id } catch { return false } },
    })
    apiSuccess.add(ok ? 1 : 0)
  })

  sleep(SLEEP.medium)
}

// ── Browser scenario ───────────────────────────
export async function browserScenario() {
  const page = await browser.newPage()
  await page.setViewportSize({ width: 1280, height: 800 })

  const sessionStart = Date.now()
  let success = false

  try {
    const loggedIn = await loginViaUI(page, DEMO_USER.email, DEMO_USER.password)
    if (!loggedIn) return

    check(page, {
      'browser under load: dashboard visible':    () => page.locator('[data-testid="dashboard"]').isVisible(),
      'browser under load: stats grid visible':   () => page.locator('[data-testid="stats-grid"]').isVisible(),
      'browser under load: board button visible': () => page.locator('[data-testid="view-board-btn"]').isVisible(),
    })

    sleep(SLEEP.medium)

    await goToBoard(page)

    check(page, {
      'browser under load: board renders':         () => page.locator('[data-testid="board-page"]').isVisible(),
      'browser under load: add-task-btn visible':  () => page.locator('[data-testid="add-task-btn"]').isVisible(),
    })

    if (__ITER === 0) await screenshot(page, 'hybrid-board-under-load')

    sleep(SLEEP.long)
    success = true

  } finally {
    browserSessionMs.add(Date.now() - sessionStart)
    browserSuccess.add(success ? 1 : 0)
    await page.close()
  }
}

export default function () {}
