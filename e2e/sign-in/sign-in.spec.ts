import { randomBytes } from 'node:crypto'
import { expect, test as base, type Page } from '@playwright/test'
import pg from 'pg'

/* Signing in as people do it, in a real browser. Every rule is tested in apps/api/test/sign-in.test.ts. */

const test = base.extend<{ page: Page }>({
  page: async ({ page }, run) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await run(page)
    expect(errors).toEqual([])
  },
})
const at = (path: string) => process.env.E2E_BASE_URL + path
const newEmail = () => `${randomBytes(5).toString('hex')}@example.test`

async function codeFor(email: string): Promise<string> {
  let text = ''
  await expect.poll(async () => (text = ((await (await fetch(process.env.E2E_MAIL_URL!)).json()) as { to: string; text: string }[]).findLast((m) => m.to === email)?.text ?? '')).not.toBe('')
  return text.match(/\b\d{6}\b/)![0]
}
async function askCode(page: Page, email: string) {
  await page.locator('#email').fill(email)
  await page.getByRole('button', { name: 'Email me a code' }).click()
  await expect(page.locator('#code')).toBeFocused()
  return codeFor(email)
}

test('a new person signs up with a code, changes their name, and signs out', async ({ page }, info) => {
  const email = newEmail()
  await page.goto(at('/path'))
  await expect(page).toHaveURL(/\/login\?from=%2Fpath$/)
  await expect(page.getByRole('link', { name: 'Continue with Google' })).toBeVisible()
  await page.screenshot({ path: info.outputPath('login.png') })
  const code = await askCode(page, email)
  await page.screenshot({ path: info.outputPath('code.png') })

  await page.locator('#code').fill(String((Number(code) + 1) % 1_000_000).padStart(6, '0'))
  await expect(page.locator('#loginErr')).toHaveText('That code does not work. Check the digits, or ask for a new code.')
  // the last digit is enough
  await page.locator('#code').fill(`${code.slice(0, 3)} ${code.slice(3)}`)
  await expect(page.locator('#name')).toBeFocused()
  await page.keyboard.type('Asha')
  await page.keyboard.press('Enter')

  await expect(page.getByRole('heading', { name: 'Hello, Asha' })).toBeVisible()
  await expect(page.getByText('This device')).toBeVisible()
  await page.screenshot({ path: info.outputPath('account.png'), fullPage: true })
  await page.getByLabel('Your name').fill('Asha Rao')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByText('Your name is saved.')).toBeVisible()
  // the token cannot be read by a script on the page
  expect(await page.evaluate(() => document.cookie)).not.toContain('nkl_')

  await page.getByRole('button', { name: 'Sign out', exact: true }).click()
  await expect(page).toHaveURL(/\/login$/)
  await page.goto(at('/account'))
  await expect(page).toHaveURL(/\/login/)
})

test('a code can still be typed after the page is loaded again, or left for another email', async ({ page }) => {
  const email = newEmail()
  await page.goto(at('/login'))
  const code = await askCode(page, email)
  await page.reload()
  await expect(page.locator('#code')).toBeVisible()
  await page.getByRole('button', { name: 'Use another email' }).click()
  await page.getByRole('button', { name: 'Email me a code' }).click()
  await expect(page.locator('#loginErr')).toContainText('less than a minute ago')
  await page.locator('#code').fill(code)
  await expect(page.locator('#name')).toBeVisible()
})

test('a demo visitor signs up and keeps their learner record', async ({ page }) => {
  const db = new pg.Client({ connectionString: process.env.E2E_DATABASE })
  await db.connect()
  const learner = async () => {
    const token = (await page.context().cookies()).find((c) => c.name === 'nkl_session')!.value
    const { sid } = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString())
    return (await db.query('select learner_id from sessions where id = $1', [sid])).rows[0].learner_id
  }
  await page.goto(at('/login'))
  await page.getByRole('button', { name: 'Try the free demo' }).click()
  await expect(page.getByRole('heading', { name: 'You are in the free demo' })).toBeVisible()
  const before = await learner()
  await page.getByRole('link', { name: 'Make an account' }).click()
  const code = await askCode(page, newEmail())
  await page.locator('#code').fill(code)
  await page.locator('#name').fill('Dev')
  await page.getByRole('button', { name: 'Start learning' }).click()
  await expect(page.getByRole('heading', { name: 'Hello, Dev' })).toBeVisible()
  expect(await learner()).toBe(before)
  await db.end()
})

test('a person signs in with Google', async ({ page }) => {
  await page.goto(at('/login'))
  await page.getByRole('link', { name: 'Continue with Google' }).click()
  await expect(page.getByRole('heading', { name: 'Hello, Gee' })).toBeVisible()
  await expect(page.getByText('or with Google')).toBeVisible()
})

test('a Google account with an address that Google does not run needs a code once', async ({ browser }, info) => {
  const email = newEmail()
  // hd: the company account that Google knows. Here it is another one
  const context = await browser.newContext({ extraHTTPHeaders: { 'x-test-person': JSON.stringify({ sub: email, email, hd: 'other.test' }) } })
  const page = await context.newPage()
  await page.goto(at('/login'))
  await page.getByRole('link', { name: 'Continue with Google' }).click()
  await expect(page.getByRole('heading', { name: 'One more step' })).toBeVisible()
  await expect(page.locator('#email')).toHaveValue(email)
  await page.screenshot({ path: info.outputPath('one-more-step.png') })
  await page.getByRole('button', { name: 'Email me a code' }).click()
  await page.locator('#code').fill(await codeFor(email))
  await page.locator('#name').fill('Joined')
  await page.keyboard.press('Enter')
  await expect(page.getByText('or with Google')).toBeVisible()

  await page.getByRole('button', { name: 'Sign out', exact: true }).click()
  await page.getByRole('link', { name: 'Continue with Google' }).click()
  await expect(page.getByRole('heading', { name: 'Hello, Joined' })).toBeVisible()
  await context.close()
})

test('a device signed out from another one is out at its next click', async ({ page, browser }) => {
  const email = newEmail()
  await page.goto(at('/login'))
  await page.locator('#email').fill(email)
  await page.keyboard.press('Enter')
  await page.locator('#code').fill(await codeFor(email))
  await page.locator('#name').fill('Two Devices')
  await page.keyboard.press('Enter')
  await expect(page.getByText('This device')).toBeVisible()

  // on another network, so it does not have to wait a minute for its code
  const other = await (await browser.newContext({ extraHTTPHeaders: { 'x-forwarded-for': '203.0.113.20' } })).newPage()
  await other.goto(at('/login'))
  await other.locator('#code, #email').fill(email)
  await other.keyboard.press('Enter')
  await expect(other.locator('#code')).toBeFocused()
  await expect.poll(async () => ((await (await fetch(process.env.E2E_MAIL_URL!)).json()) as { to: string }[]).filter((m) => m.to === email).length).toBe(2)
  await other.locator('#code').fill(await codeFor(email))
  await expect(other.getByRole('heading', { name: 'Hello, Two Devices' })).toBeVisible()

  await other.getByRole('button', { name: /^Sign out .* on / }).click()
  await expect(other.getByText(/is signed out\.$/)).toBeVisible()
  await page.reload()
  await expect(page).toHaveURL(/\/login/)
  await other.close()
})

test('a problem with Google is explained on the sign-in page', async ({ page }) => {
  await page.goto(at('/login?error=google-cancelled'))
  await expect(page.locator('#loginErr')).toHaveText('You stopped signing in with Google. Try again, or use a code by email.')
})
