/**
 * k6/scripts/02-login-flow.js
 *
 * TEST: Authentication Flow
 * ─────────────────────────────────────────────
 * Tests the full login/logout cycle including:
 *  - Wrong password shows error message
 *  - Correct credentials redirect to /dashboard
 *  - Dashboard content renders (title, stats-grid)
 *  - Sidebar nav to /board works while authenticated
 *  - Logout redirects to /login
 *  - Unauthenticated access to /dashboard redirects to /login
 *
 * Target app: Uizard-inspired light theme
 *
 * Run:
 *   k6 run k6/scripts/02-login-flow.js
 */

import { browser } from 'k6/browser'
import { check, sleep } from 'k6'
import { Rate, Trend } from 'k6/metrics'
import { DEMO_USER, THRESHOLDS, SLEEP } from '../utils/config.js'
import { goto, loginViaUI, logoutViaUI, goToBoard, screenshot } from '../utils/helpers.js'

const loginSuccess  = new Rate('login_success_rate')
const loginDuration = new Trend('login_duration_ms', true)
const dashLoadTime  = new Trend('dashboard_load_ms', true)

export const options = {
  scenarios: {
    login_flow: {
      executor: 'shared-iterations',
      vus: 2,
      iterations: 6,
      options: { browser: { type: 'chromium' } },
    },
  },
  thresholds: {
    ...THRESHOLDS,
    login_success_rate: ['rate==1.0'],
    login_duration_ms:  ['p(95)<4000'],
    dashboard_load_ms:  ['p(95)<3000'],
  },
}

export default async function () {
  const page = await browser.newPage()
  await page.setViewportSize({ width: 1280, height: 800 })

  try {
    // ── A: Wrong password ──────────────────────────
    await goto(page, '/login')
    await page.waitForSelector('[data-testid="login-form"]')

    await page.locator('[data-testid="email-input"]').fill(DEMO_USER.email)
    await page.locator('[data-testid="password-input"]').fill('wrongpassword')
    await page.locator('[data-testid="login-btn"]').click()
    await sleep(SLEEP.short)

    check(page, {
      'login: wrong password shows error': () =>
        page.locator('[data-testid="error-msg"]').isVisible(),
      'login: wrong password stays on /login': () =>
        page.url().includes('/login'),
    })

    sleep(SLEEP.short)

    // ── B: Correct login ───────────────────────────
    const loginStart = Date.now()
    await page.locator('[data-testid="password-input"]').clear()
    await page.locator('[data-testid="password-input"]').fill(DEMO_USER.password)
    await page.locator('[data-testid="login-btn"]').click()

    const dashStart = Date.now()
    await page.waitForSelector('[data-testid="dashboard"]', { timeout: 7000 })
    dashLoadTime.add(Date.now() - dashStart)
    loginDuration.add(Date.now() - loginStart)

    const ok = check(page, {
      'login: redirects to /dashboard':     () => page.url().includes('/dashboard'),
      'login: dashboard title visible':     () => page.locator('[data-testid="dashboard-title"]').isVisible(),
      'login: stats grid rendered':         () => page.locator('[data-testid="stats-grid"]').isVisible(),
      'login: view-board btn present':      () => page.locator('[data-testid="view-board-btn"]').isVisible(),
      'login: logout btn in sidebar':       () => page.locator('[data-testid="logout-btn"]').isVisible(),
    })
    loginSuccess.add(ok ? 1 : 0)

    if (__ITER === 0) await screenshot(page, 'dashboard-post-login')

    sleep(SLEEP.medium)

    // ── C: Sidebar navigation to board ────────────
    await goToBoard(page)

    check(page, {
      'login: sidebar nav to /board works': () => page.url().includes('/board'),
      'login: board page renders':          () => page.locator('[data-testid="board-page"]').isVisible(),
    })

    sleep(SLEEP.short)

    // ── D: Logout ──────────────────────────────────
    await logoutViaUI(page)
    await sleep(SLEEP.short)

    check(page, {
      'login: logout redirects to /login': () => page.url().includes('/login'),
    })

    // ── E: Unauthenticated redirect ────────────────
    await goto(page, '/dashboard')
    await sleep(SLEEP.medium)

    check(page, {
      'login: unauth /dashboard redirects to /login': () => page.url().includes('/login'),
    })

  } finally {
    await page.close()
  }
}
