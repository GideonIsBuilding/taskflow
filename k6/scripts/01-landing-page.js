/**
 * k6/scripts/01-landing-page.js
 *
 * TEST: Landing Page Load Performance
 * ─────────────────────────────────────────────
 * Verifies the TaskFlow landing page loads correctly,
 * checks key UI elements, and measures page performance.
 *
 * Target app: Uizard-inspired light theme
 *
 * Run:
 *   k6 run k6/scripts/01-landing-page.js
 */

import { browser } from 'k6/browser'
import { check, sleep } from 'k6'
import { Trend, Rate, Counter } from 'k6/metrics'
import { BASE_URL, THRESHOLDS, SLEEP } from '../utils/config.js'
import { goto, screenshot } from '../utils/helpers.js'

const landingLoadTime = new Trend('landing_load_ms', true)
const landingSuccess  = new Rate('landing_success_rate')
const landingVisits   = new Counter('landing_visits')

export const options = {
  scenarios: {
    landing: {
      executor: 'constant-vus',
      vus: 2,
      duration: '30s',
      options: { browser: { type: 'chromium' } },
    },
  },
  thresholds: {
    ...THRESHOLDS,
    landing_load_ms:      ['p(95)<2500', 'avg<1500'],
    landing_success_rate: ['rate>0.95'],
  },
}

export default async function () {
  const page = await browser.newPage()
  await page.setViewportSize({ width: 1280, height: 800 })

  const start = Date.now()

  try {
    const res = await goto(page, '/')
    landingLoadTime.add(Date.now() - start)
    landingVisits.add(1)

    const ok = check(page, {
      'landing: HTTP 200':                () => res && res.status() === 200,
      'landing: h1 heading visible':      () => page.locator('h1').isVisible(),
      'landing: Get started link exists': () => page.locator('a[href="/register"]').first().isVisible(),
      'landing: Sign in link exists':     () => page.locator('a[href="/login"]').isVisible(),
      'landing: loaded under 3s':         () => (Date.now() - start) < 3000,
    })

    landingSuccess.add(ok ? 1 : 0)

    if (__ITER === 0) await screenshot(page, 'landing')

    sleep(SLEEP.medium)

    // Interaction: click Get Started
    await page.locator('a[href="/register"]').first().click()
    await page.waitForSelector('[data-testid="register-form"]', { timeout: 5000 })

    check(page, {
      'landing: Get Started navigates to /register': () => page.url().includes('/register'),
    })

  } finally {
    await page.close()
  }
}
