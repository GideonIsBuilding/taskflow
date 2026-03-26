/**
 * k6/scripts/06-registration-flow.js
 *
 * TEST: New User Registration Flow
 * ─────────────────────────────────────────────
 * Tests:
 *  - Register form renders correctly
 *  - Short password is blocked by HTML5 validation
 *  - Successful registration redirects to /dashboard
 *  - Dashboard is immediately usable after signup
 *  - Duplicate email returns an error
 *
 * Target app: Uizard-inspired light theme
 *
 * Run:
 *   k6 run k6/scripts/06-registration-flow.js
 */

import { browser } from 'k6/browser'
import { check, sleep } from 'k6'
import { Trend, Rate } from 'k6/metrics'
import { BASE_URL, SLEEP } from '../utils/config.js'
import { goto, screenshot } from '../utils/helpers.js'

const regDuration = new Trend('registration_duration_ms', true)
const regSuccess  = new Rate('registration_success_rate')

export const options = {
  scenarios: {
    registration: {
      executor: 'shared-iterations',
      vus: 2,
      iterations: 4,
      options: { browser: { type: 'chromium' } },
    },
  },
  thresholds: {
    registration_duration_ms: ['p(95)<5000'],
    registration_success_rate: ['rate>0.95'],
    checks: ['rate>0.9'],
  },
}

export default async function () {
  const page = await browser.newPage()
  await page.setViewportSize({ width: 1280, height: 800 })

  // Unique email per run to avoid conflicts
  const uniqueEmail = `k6user_vu${__VU}_i${__ITER}_${Date.now()}@test.dev`

  try {
    // ── Register page loads ────────────────────────
    await goto(page, '/register')
    await page.waitForSelector('[data-testid="register-form"]')

    check(page, {
      'register: form visible':          () => page.locator('[data-testid="register-form"]').isVisible(),
      'register: name input present':    () => page.locator('[data-testid="name-input"]').isVisible(),
      'register: email input present':   () => page.locator('[data-testid="email-input"]').isVisible(),
      'register: password input present':() => page.locator('[data-testid="password-input"]').isVisible(),
      'register: submit button present': () => page.locator('[data-testid="register-btn"]').isVisible(),
    })

    sleep(SLEEP.short)

    // ── Short password blocked ─────────────────────
    await page.locator('[data-testid="name-input"]').fill('Test User')
    await page.locator('[data-testid="email-input"]').fill(uniqueEmail)
    await page.locator('[data-testid="password-input"]').fill('short')
    await page.locator('[data-testid="register-btn"]').click()
    await sleep(SLEEP.short)

    check(page, {
      'register: short password blocked': () => !page.url().includes('/dashboard'),
    })

    // ── Successful registration ────────────────────
    await page.locator('[data-testid="password-input"]').clear()
    await page.locator('[data-testid="password-input"]').fill('securepassword99')

    const start = Date.now()
    await page.locator('[data-testid="register-btn"]').click()
    await page.waitForSelector('[data-testid="dashboard"]', { timeout: 8000 })
    regDuration.add(Date.now() - start)

    const ok = check(page, {
      'register: redirects to /dashboard':        () => page.url().includes('/dashboard'),
      'register: dashboard accessible post-signup':() => page.locator('[data-testid="dashboard"]').isVisible(),
      'register: dashboard title visible':        () => page.locator('[data-testid="dashboard-title"]').isVisible(),
      'register: logout btn available post-signup':() => page.locator('[data-testid="logout-btn"]').isVisible(),
    })
    regSuccess.add(ok ? 1 : 0)

    if (__ITER === 0) await screenshot(page, 'post-registration-dashboard')

    sleep(SLEEP.short)

    // ── Duplicate email error ──────────────────────
    // Logout first, then try to register with the same email
    await fetch(`${BASE_URL}/api/auth/logout`, { method: 'POST' }).catch(() => {})
    await goto(page, '/register')
    await page.waitForSelector('[data-testid="register-form"]')

    await page.locator('[data-testid="name-input"]').fill('Duplicate User')
    await page.locator('[data-testid="email-input"]').fill(uniqueEmail)
    await page.locator('[data-testid="password-input"]').fill('securepassword99')
    await page.locator('[data-testid="register-btn"]').click()
    await sleep(SLEEP.medium)

    check(page, {
      'register: duplicate email shows error': () =>
        page.locator('[data-testid="error-msg"]').isVisible(),
    })

  } finally {
    await page.close()
  }
}
