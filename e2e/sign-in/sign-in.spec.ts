import { randomBytes } from 'node:crypto'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test as base, type Page } from '@playwright/test'
import pg from 'pg'
import { capstoneRecord, MODULE } from '../../tests/contract/course'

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

/** Nothing on the open screen may stick out at the side: the page hides it, so nobody could reach it. */
const cutOff = (page: Page) => page.evaluate(() => [...document.querySelectorAll('.screen.active *')].filter((e) => e.getClientRects().length && e.getBoundingClientRect().right > innerWidth + 1).map((e) => e.id || e.className || e.tagName))
/** Where a new learner arrives: the first questions, which know their name already. */
async function firstQuestions(page: Page, name: string, field: string) {
  await expect(page).toHaveURL(at('/'))
  await page.waitForLoadState('networkidle')
  await page.locator('#startBtn').click()
  // their name is known, so the fields come first. Orbi's greeting proves nothing here: on a phone it stops in the middle of
  // a word when it would cover the cards, sooner on a slow computer
  await expect(page.locator('#fieldGrid .ocard').first()).toBeVisible()
  await expect(page.locator('#nameInput')).toBeHidden()
  await page.locator('#fieldGrid .ocard', { hasText: field }).click()
  await page.locator('#roleGrid .ocard').first().click()
  await expect(page.locator('.screen.active textarea, .screen.active input').first()).toBeVisible()
  expect(await cutOff(page)).toEqual([])
}
const profile = async (page: Page) => (await page.request.get(at('/api/learner'))).json()

test('a new person signs up, answers the first questions and opens a lesson, and comes back to it', async ({ page }, info) => {
  const email = newEmail()
  // whatever page they came for, a new learner starts with the first questions
  await page.goto(at('/library'))
  await expect(page).toHaveURL(/\/login\?from=%2Flibrary$/)
  await page.locator('#code, #email').fill(email)
  await page.keyboard.press('Enter')
  await page.locator('#code').fill(await codeFor(email))
  await page.locator('#name').fill('Asha')
  await page.keyboard.press('Enter')
  await firstQuestions(page, 'Asha', 'Finance')
  await page.screenshot({ path: info.outputPath('questions.png') })
  await expect.poll(() => profile(page)).toMatchObject({ name: 'Asha', profile: { name: 'Asha', field: 'finance' } })

  await page.goto(at('/library'))
  await page.screenshot({ path: info.outputPath('library.png') })
  await page.locator(`a[href="/module/${MODULE.agents}"]`).click()
  await page.getByRole('button', { name: 'Skip the pre-check' }).click()
  await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible()

  // all of it is in the database, and nothing in the web app's files
  const { learnerId } = await (await page.request.get(at('/api/auth'))).json()
  const db = new pg.Client({ connectionString: process.env.E2E_DATABASE })
  await db.connect()
  expect((await db.query('select field from learner_profiles where learner_id = $1', [learnerId])).rows).toEqual([{ field: 'finance' }])
  expect((await db.query('select module_id, sector from module_progress where learner_id = $1', [learnerId])).rows).toEqual([{ module_id: MODULE.agents, sector: 'finance' }])

  // a goal, chosen on the page
  await page.goto(at('/path'))
  await page.getByRole('button', { name: /choose|start/i }).filter({ visible: true }).first().click()
  await expect.poll(async () => (await db.query('select capstone_id from learning_paths where learner_id = $1 and active', [learnerId])).rows).toEqual([{ capstone_id: capstoneRecord.id }])
  await page.reload()
  await expect(page.getByText(capstoneRecord.live.doc.title).filter({ visible: true }).first()).toBeVisible()
  await page.screenshot({ path: info.outputPath('path.png') })
  await db.end()
  expect(existsSync(join(process.env.E2E_DATA_DIR!, 'learners', `${learnerId}.json`))).toBe(false)

  // signed out: the lessons are closed, also to a copy of the address and to a cookie of the old demo
  await page.request.delete(at('/api/auth'), { headers: { origin: at('') } })
  await page.context().addCookies([{ name: 'nkl_lid', value: learnerId, url: at('') }, { name: 'nkl_demo', value: '1', url: at('') }])
  expect(await profile(page)).toEqual({ profile: null })
  await page.goto(at('/library'))
  await expect(page).toHaveURL(/\/login/)
})

async function staff(role: string) {
  const db = new pg.Client({ connectionString: process.env.E2E_DATABASE })
  await db.connect()
  const email = newEmail()
  await db.query("insert into users (id, email, name) values (gen_random_uuid(), $1, 'Staff')", [email])
  await db.query('insert into user_roles (user_id, role) select id, $2 from users where email = $1', [email, role])
  await db.end()
  return email
}

test('an admin signs in with the emailed code alone, and the Studio opens', async ({ page }, info) => {
  const email = await staff('admin')
  await page.goto(at('/studio/insights'))
  await expect(page).toHaveURL(/\/login\?from=%2Fstudio%2Finsights$/)
  // nothing on the page tells a stranger that there is more
  await expect(page.locator('body')).not.toContainText(/admin|studio/i)
  expect((await page.request.get(at('/api/studio/modules'))).status()).toBe(401)
  await page.locator('#code').fill(await askCode(page, email))
  await expect(page).toHaveURL(at('/studio/insights'))
  // a phone keeps the menu behind a button
  const menu = page.getByRole('button', { name: 'Open the menu' })
  if (await menu.isVisible()) await menu.click()
  await expect(page.getByRole('link', { name: 'Module reviews' })).toBeVisible()
  expect((await page.request.get(at('/api/studio/modules'))).status()).toBe(200)
  await page.screenshot({ path: info.outputPath('studio.png') })

  // the way back in from the account page, and out again
  await page.goto(at('/account'))
  await page.getByRole('link', { name: 'Open the Content Studio' }).click()
  await expect(page).toHaveURL(at('/studio'))
  if (await menu.isVisible()) await menu.click()
  await page.getByRole('button', { name: 'Sign out' }).click()
  // a page that was still loading notices the sign-out first, and remembers where they were
  await expect(page).toHaveURL(/\/login(\?from=%2Fstudio)?$/)
  expect((await page.request.get(at('/api/studio/modules'))).status()).toBe(401)
})

test('the Studio stays closed for an author and a learner', async ({ page }) => {
  const email = await staff('author')
  await page.goto(at('/login?from=/studio'))
  await page.locator('#code').fill(await askCode(page, email))
  await expect(page).toHaveURL(at('/'))
  expect((await page.request.get(at('/api/studio/modules'))).status()).toBe(401)
  await page.goto(at('/studio/insights'))
  await expect(page).toHaveURL(at('/account'))
  await expect(page.getByText('The Content Studio does not open for your role yet.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Open the Content Studio' })).toHaveCount(0)
})

test('a new person signs up with a code, changes their name, and signs out', async ({ page }, info) => {
  const email = newEmail()
  await page.goto(at('/path'))
  await expect(page).toHaveURL(/\/login\?from=%2Fpath$/)
  await expect(page.getByRole('button', { name: 'Try the free demo' })).toBeVisible()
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

  await expect(page).toHaveURL(at('/'))
  await page.goto(at('/account'))
  await expect(page.getByRole('heading', { name: 'Hello, Asha' })).toBeVisible()
  await expect(page.getByText('This device')).toBeVisible()
  await page.screenshot({ path: info.outputPath('account.png'), fullPage: true })
  // nothing to fill in until they ask for it
  await expect(page.locator('main input')).toHaveCount(0)
  await page.getByRole('button', { name: 'Change your name' }).click()
  await expect(page.getByLabel('Your name', { exact: true })).toBeFocused()
  await page.getByLabel('Your name', { exact: true }).fill('Asha Rao')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByText('Your name is saved.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Hello, Asha Rao' })).toBeVisible()
  const next = newEmail()
  await page.getByRole('button', { name: 'Change your email address' }).click()
  await page.screenshot({ path: info.outputPath('change-email.png'), fullPage: true })
  await page.getByLabel('New email address').fill(next)
  await page.keyboard.press('Enter')
  await page.getByLabel('Six-digit code').fill(await codeFor(next))
  await page.getByRole('button', { name: 'Confirm' }).click()
  await expect(page.getByText('Your email address is changed')).toBeVisible()
  await expect(page.getByText(next)).toBeVisible()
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

test('a demo visitor signs up, keeps their learner record, and is asked the first questions again', async ({ page }, info) => {
  const db = new pg.Client({ connectionString: process.env.E2E_DATABASE })
  await db.connect()
  const learner = async () => {
    const token = (await page.context().cookies()).find((c) => c.name === 'nkl_session')!.value
    const { sid } = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString())
    return (await db.query('select learner_id from sessions where id = $1', [sid])).rows[0].learner_id
  }
  await page.goto(at('/login'))
  await page.getByRole('button', { name: 'Try the free demo' }).click()
  await expect(page).toHaveURL(at('/'))
  await page.locator('#startBtn').click()
  await page.locator('#nameInput').fill('Visitor')
  await page.locator('#skipAll').click()
  await expect.poll(() => profile(page)).toMatchObject({ profile: { name: 'Visitor' } })
  await page.screenshot({ path: info.outputPath('dashboard.png'), fullPage: true })
  await page.getByRole('link', { name: 'My account' }).click()
  await expect(page.getByRole('heading', { name: 'You are in the free demo' })).toBeVisible()
  const before = await learner()
  await page.getByRole('link', { name: 'Make an account' }).click()
  const code = await askCode(page, newEmail())
  await page.locator('#code').fill(code)
  await page.locator('#name').fill('Dev')
  await page.getByRole('button', { name: 'Start learning' }).click()
  await firstQuestions(page, 'Dev', 'Healthcare')
  expect(await learner()).toBe(before)
  await db.end()
})

test('a new name on the account page is the name at home too', async ({ page }) => {
  const email = newEmail()
  await page.goto(at('/login'))
  await page.locator('#code').fill(await askCode(page, email))
  await page.locator('#name').fill('Asha')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(at('/'))
  await page.request.put(at('/api/learner'), { headers: { origin: at('') }, data: { profile: { name: 'Asha', field: 'finance', max: 7 } } })
  await page.goto(at('/'))
  const greeting = page.locator('.screen.active em').first()
  await expect(greeting).toHaveText('Asha')
  await page.getByRole('link', { name: 'My account' }).click()
  await page.getByRole('button', { name: 'Change your name' }).click()
  await page.getByLabel('Your name', { exact: true }).fill('Asha Rao')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByText('Your name is saved.')).toBeVisible()
  await page.getByRole('link', { name: 'Go to my lessons' }).click()
  await expect(greeting).toHaveText('Asha Rao')
  // the answers still in memory must not bring the old name back: wait longer than the app does before it saves them
  await page.waitForTimeout(1_500)
  expect(await profile(page)).toMatchObject({ profile: { name: 'Asha Rao', field: 'finance' } })
})

test('a device signed out from another one is out at its next click', async ({ page, browser }) => {
  const email = newEmail()
  await page.goto(at('/login'))
  await page.locator('#email').fill(email)
  await page.keyboard.press('Enter')
  await page.locator('#code').fill(await codeFor(email))
  await page.locator('#name').fill('Two Devices')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(at('/'))

  // on another network, so it does not have to wait a minute for its code
  const other = await (await browser.newContext({ extraHTTPHeaders: { 'x-forwarded-for': '203.0.113.20' } })).newPage()
  await other.goto(at('/login'))
  await other.locator('#code, #email').fill(email)
  await other.keyboard.press('Enter')
  await expect(other.locator('#code')).toBeFocused()
  await expect.poll(async () => ((await (await fetch(process.env.E2E_MAIL_URL!)).json()) as { to: string }[]).filter((m) => m.to === email).length).toBe(2)
  await other.locator('#code').fill(await codeFor(email))
  await expect(other).toHaveURL(at('/'))
  await other.goto(at('/account'))
  await expect(other.getByRole('heading', { name: 'Hello, Two Devices' })).toBeVisible()

  await other.getByRole('button', { name: /^Sign out .* on / }).click()
  await expect(other.getByText(/is signed out\.$/)).toBeVisible()
  await page.reload()
  await expect(page).toHaveURL(/\/login/)
  await other.close()
})
