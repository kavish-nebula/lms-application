import { randomBytes } from 'node:crypto'
import { expect, test as base, type Page } from '@playwright/test'
import { editionDoc, MODULE } from '../tests/contract/course'

/* Whole journeys, as people make them. The details of every rule are in tests/contract; these make sure the
   screens and the app work together. Any error in the page fails the journey. */

const test = base.extend<{ page: Page }>({
  page: async ({ page }, run) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await run(page)
    expect(errors).toEqual([])
  },
})
const at = (path: string) => process.env.E2E_BASE_URL + path

/** The first-time questions as far as the learner's problem. */
async function firstAnswers(page: Page, name: string, field: string) {
  await page.locator('#startBtn').click()
  await page.locator('#nameInput').fill(name)
  await page.locator('#nameInput').press('Enter')
  await page.locator('#fieldGrid .ocard', { hasText: field }).click()
  await page.locator('#roleGrid .ocard').first().click()
  await expect(page.locator('.screen.active textarea, .screen.active input').first()).toBeVisible()
}

async function signUp(page: Page, name: string, code?: string) {
  if (code) await page.getByRole('tab', { name: /Admin/ }).click()
  await page.getByRole('button', { name: 'Create an account' }).click()
  await page.locator('#name').fill(name)
  await page.locator('#email').fill(`${randomBytes(5).toString('hex')}@example.test`)
  await page.locator('#password').fill(randomBytes(10).toString('hex'))
  if (code) await page.locator('#code').fill(code)
  await page.getByRole('button', { name: /^Create (admin )?account$/ }).click()
  await page.waitForURL((u) => !u.pathname.startsWith('/login'))
}

test('a demo visitor in healthcare opens a module and makes the first decision', async ({ page }) => {
  await page.goto(at('/login'))
  await page.getByRole('button', { name: /Try the free demo/ }).click()
  await firstAnswers(page, 'Asha', 'Healthcare')
  await expect.poll(async () => (await page.request.get(at('/api/learner'))).json()).toMatchObject({ profile: { field: 'health' } })

  await page.goto(at('/library'))
  await page.locator(`a[href="/module/${MODULE.agents}"]`).click()
  await page.getByRole('button', { name: 'Skip the pre-check' }).click()
  const { guess } = editionDoc(MODULE.agents, 'health').hook
  const right = guess.options.find((o: { correct: boolean }) => o.correct)
  const start = page.getByRole('button', { name: /start the module/ })
  await expect(start).toBeDisabled()
  await page.getByText(right.text).click()
  await page.getByRole('button', { name: 'See what happens' }).click()
  // the reason comes from the server, only now
  await expect(page.getByText(right.rationale)).toBeVisible()
  await start.click()
  await expect(page.getByRole('heading', { name: 'Concept', level: 2 })).toBeVisible()
})

test('a new learner who came for the library is asked the first questions, and is remembered', async ({ page }) => {
  await page.goto(at('/library'))
  await expect(page).toHaveURL(/\/login/)
  await signUp(page, 'Bela Example')
  await expect(page).toHaveURL(at('/'))
  await firstAnswers(page, 'Bela', 'Finance')
  await expect.poll(async () => (await page.request.get(at('/api/learner'))).json()).toMatchObject({ profile: { name: 'Bela', field: 'finance' } })
  await page.reload()
  await expect.poll(async () => (await page.request.get(at('/api/learner'))).json()).toMatchObject({ profile: { name: 'Bela', field: 'finance' } })
})

test('staff open the Studio and preview a module', async ({ page }) => {
  await page.goto(at('/studio'))
  await signUp(page, 'Chitra Example', process.env.E2E_ADMIN_CODE)
  await expect(page).toHaveURL(/\/studio/)
  await page.goto(at(`/studio/modules/${MODULE.mcp}/preview`))
  await expect(page.getByRole('heading', { name: 'Problem hook', level: 2 })).toBeVisible()
})
