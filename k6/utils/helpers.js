// k6/utils/helpers.js
// ─────────────────────────────────────────────
// Reusable browser actions for the Uizard-inspired TaskFlow app
//
// UI structure (neobrutalist / Uizard version):
//  - Sidebar: fixed left nav with Dashboard + My Tasks links
//  - /login  → [data-testid="login-form"], email-input, password-input, login-btn
//  - /dashboard → [data-testid="dashboard"], dashboard-title, stats-grid, view-board-btn
//  - /board  → [data-testid="board-page"], add-task-btn, task-modal
//              task-title-input, task-priority-select (buttons), task-status-select (buttons)
//              create-task-btn, cancel-task-btn
//              column-todo, column-inprogress, column-done, column-archived (group wrappers)
//              task-card-{id}, delete-task-{id}
//  - logout  → [data-testid="logout-btn"] inside the sidebar footer
// ─────────────────────────────────────────────

import { check, sleep } from 'k6'
import { BASE_URL, SLEEP } from './config.js'

/**
 * Navigate to a path and wait for network idle
 */
export async function goto(page, path) {
  return await page.goto(`${BASE_URL}${path}`, { waitUntil: 'networkidle' })
}

/**
 * Login via the /login UI form.
 * Returns true if dashboard loaded successfully.
 */
export async function loginViaUI(page, email, password) {
  await goto(page, '/login')
  await page.waitForSelector('[data-testid="login-form"]', { timeout: 5000 })

  await page.locator('[data-testid="email-input"]').fill(email)
  await page.locator('[data-testid="password-input"]').fill(password)
  await page.locator('[data-testid="login-btn"]').click()

  await page.waitForSelector('[data-testid="dashboard"]', { timeout: 8000 })

  const success = await page.locator('[data-testid="dashboard"]').isVisible()
  check(null, { 'login: dashboard visible after login': () => success })
  return success
}

/**
 * Open the New Task modal and create a task.
 * Uses button toggles (not <select>) for priority and status.
 */
export async function createTaskViaUI(page, {
  title = 'k6 test task',
  description = '',
  priority = 'medium',
  status = 'todo',
} = {}) {
  // Open modal from topbar button
  await page.locator('[data-testid="add-task-btn"]').click()
  await page.waitForSelector('[data-testid="task-modal"]', { timeout: 4000 })

  // Fill title
  await page.locator('[data-testid="task-title-input"]').fill(title)

  // Fill description if provided
  if (description) {
    await page.locator('[data-testid="task-desc-input"]').fill(description)
  }

  // Priority — these are button toggles, not a <select>
  // Each priority button has data-testid="task-priority-select"
  // We click the one whose text matches the priority
  const priorityBtns = page.locator('[data-testid="task-priority-select"]')
  const count = await priorityBtns.count()
  for (let i = 0; i < count; i++) {
    const btn = priorityBtns.nth(i)
    const text = await btn.textContent()
    if (text && text.toLowerCase().trim() === priority.toLowerCase()) {
      await btn.click()
      break
    }
  }

  // Status — same pattern with data-testid="task-status-select"
  const statusMap = { todo: 'not started', inprogress: 'in progress', done: 'done' }
  const statusLabel = statusMap[status] || status.toLowerCase()
  const statusBtns = page.locator('[data-testid="task-status-select"]')
  const sCount = await statusBtns.count()
  for (let i = 0; i < sCount; i++) {
    const btn = statusBtns.nth(i)
    const text = await btn.textContent()
    if (text && text.toLowerCase().trim() === statusLabel) {
      await btn.click()
      break
    }
  }

  // Submit
  await page.locator('[data-testid="create-task-btn"]').click()

  // Wait for modal to close
  await page.waitForSelector('[data-testid="task-modal"]', {
    state: 'hidden', timeout: 4000
  }).catch(() => {})

  sleep(SLEEP.short)
}

/**
 * Navigate to the board via the sidebar "My Tasks" link
 */
export async function goToBoard(page) {
  await page.locator('a[href="/board"]').click()
  await page.waitForSelector('[data-testid="board-page"]', { timeout: 5000 })
}

/**
 * Navigate to the dashboard via the sidebar "Dashboard" link
 */
export async function goToDashboard(page) {
  await page.locator('a[href="/dashboard"]').click()
  await page.waitForSelector('[data-testid="dashboard"]', { timeout: 5000 })
}

/**
 * Logout via the sidebar footer button
 */
export async function logoutViaUI(page) {
  const btn = page.locator('[data-testid="logout-btn"]')
  const visible = await btn.isVisible()
  if (visible) {
    await btn.click()
    await page.waitForNavigation({ timeout: 4000 }).catch(() => {})
  }
}

/**
 * Take a timestamped screenshot
 */
export async function screenshot(page, name) {
  await page.screenshot({ path: `k6/reports/${name}-${Date.now()}.png` })
}
