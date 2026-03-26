/**
 * k6/scripts/05-mobile-emulation.js
 *
 * TEST: Mobile Device Emulation
 * ─────────────────────────────────────────────
 * Simulates the app on iPhone 13, Pixel 5, and iPad Air.
 * Verifies the layout is usable on mobile viewports and
 * measures load times per device profile.
 *
 * Target app: Uizard-inspired light theme
 *
 * Run:
 *   k6 run k6/scripts/05-mobile-emulation.js
 */

import { browser } from 'k6/browser'
import { check, sleep } from 'k6'
import { Trend, Rate } from 'k6/metrics'
import { BASE_URL, DEMO_USER, SLEEP } from '../utils/config.js'
import { screenshot } from '../utils/helpers.js'

const mobileLoadTime  = new Trend('mobile_load_ms', true)
const mobileSuccess   = new Rate('mobile_success_rate')

const DEVICES = [
  {
    name: 'iPhone 13',
    viewport: { width: 390, height: 844 },
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1',
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  },
  {
    name: 'Pixel 5',
    viewport: { width: 393, height: 851 },
    userAgent: 'Mozilla/5.0 (Linux; Android 11; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/95.0.4638.74 Mobile Safari/537.36',
    deviceScaleFactor: 2.75,
    isMobile: true,
    hasTouch: true,
  },
  {
    name: 'iPad Air',
    viewport: { width: 820, height: 1180 },
    userAgent: 'Mozilla/5.0 (iPad; CPU OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1',
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  },
]

export const options = {
  scenarios: {
    iphone: { executor: 'shared-iterations', vus: 1, iterations: 2, options: { browser: { type: 'chromium' } }, exec: 'testDevice', env: { DEVICE_INDEX: '0' } },
    pixel:  { executor: 'shared-iterations', vus: 1, iterations: 2, options: { browser: { type: 'chromium' } }, exec: 'testDevice', env: { DEVICE_INDEX: '1' } },
    ipad:   { executor: 'shared-iterations', vus: 1, iterations: 2, options: { browser: { type: 'chromium' } }, exec: 'testDevice', env: { DEVICE_INDEX: '2' } },
  },
  thresholds: {
    mobile_load_ms:    ['p(95)<4000'],
    mobile_success_rate: ['rate>0.9'],
    checks:            ['rate>0.9'],
  },
}

export async function testDevice() {
  const device = DEVICES[parseInt(__ENV.DEVICE_INDEX || '0')]
  const context = await browser.newContext({
    viewport:          device.viewport,
    userAgent:         device.userAgent,
    deviceScaleFactor: device.deviceScaleFactor,
    isMobile:          device.isMobile,
    hasTouch:          device.hasTouch,
  })
  const page = await context.newPage()
  const name = device.name

  console.log(`Testing on: ${name} (${device.viewport.width}×${device.viewport.height})`)

  try {
    // ── Landing page ───────────────────────────────
    const start = Date.now()
    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' })
    mobileLoadTime.add(Date.now() - start)

    const landingOk = check(page, {
      [`${name}: landing loads`]:         () => page.locator('h1').isVisible(),
      [`${name}: nav is visible`]:        () => page.locator('nav').isVisible(),
      [`${name}: CTA button visible`]:    () => page.locator('a[href="/register"]').first().isVisible(),
    })
    mobileSuccess.add(landingOk ? 1 : 0)

    if (__ITER === 0) await screenshot(page, `mobile-landing-${name.replace(' ', '-').toLowerCase()}`)

    sleep(SLEEP.short)

    // ── Login page ─────────────────────────────────
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' })

    check(page, {
      [`${name}: login form renders`]:   () => page.locator('[data-testid="login-form"]').isVisible(),
      [`${name}: email input visible`]:  () => page.locator('[data-testid="email-input"]').isVisible(),
    })

    // Use tap() for touch devices
    await page.locator('[data-testid="email-input"]').tap()
    await page.locator('[data-testid="email-input"]').fill(DEMO_USER.email)
    await page.locator('[data-testid="password-input"]').tap()
    await page.locator('[data-testid="password-input"]').fill(DEMO_USER.password)
    await page.locator('[data-testid="login-btn"]').tap()

    await page.waitForSelector('[data-testid="dashboard"]', { timeout: 7000 })

    check(page, {
      [`${name}: dashboard accessible on mobile`]: () =>
        page.locator('[data-testid="dashboard"]').isVisible(),
      [`${name}: dashboard title visible`]:        () =>
        page.locator('[data-testid="dashboard-title"]').isVisible(),
    })

    sleep(SLEEP.short)

    // ── Board page ─────────────────────────────────
    await page.locator('[data-testid="view-board-btn"]').tap()
    await page.waitForSelector('[data-testid="board-page"]', { timeout: 6000 })

    check(page, {
      [`${name}: board renders on mobile`]:       () => page.locator('[data-testid="board-page"]').isVisible(),
      [`${name}: add-task-btn visible on mobile`]: () => page.locator('[data-testid="add-task-btn"]').isVisible(),
    })

    if (__ITER === 0) await screenshot(page, `mobile-board-${name.replace(' ', '-').toLowerCase()}`)

    sleep(SLEEP.medium)

  } finally {
    await page.close()
    await context.close()
  }
}

export default function () {}
