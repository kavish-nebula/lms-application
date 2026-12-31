import { randomBytes } from 'node:crypto'
import { expect, test as base, type Page } from '@playwright/test'
import { editionDoc, MODULE, publishedDoc } from '../tests/contract/course'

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

test('a lesson and a failed quiz fit the screen, and Orbi leaves the buttons free', async ({ page }) => {
  await page.goto(at('/login'))
  await page.getByRole('button', { name: /Try the free demo/ }).click()
  await firstAnswers(page, 'Asha', 'Healthcare')
  await page.goto(at(`/module/${MODULE.mcp}`))
  await page.getByRole('button', { name: 'Skip the pre-check' }).click()
  const next = page.locator('.cx-foot .next')

  // the card of a lesson hides whatever is wider than itself
  await next.click()
  await page.getByRole('button', { name: 'Step by step' }).click()
  await expect(page.locator('.mx-stepper')).toBeVisible()
  expect(await page.locator('.cx-topic.on .cx-topbody').evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(1)

  for (const stage of ['Worked example', 'Guided practice', 'Quiz']) {
    await next.click()
    await expect(page.locator('#cx-stage-h')).toHaveText(stage)
  }
  const { variants } = publishedDoc(MODULE.mcp).quiz
  for (const q of await page.locator('fieldset.cx-item').all()) {
    const prompt = (await q.locator('.cx-prompt').innerText()).trim()
    const wrong = variants.flat().find((v: { prompt: string }) => v.prompt.trim() === prompt).options.find((o: { correct: boolean }) => !o.correct)
    await q.getByText(wrong.text, { exact: true }).click()
  }
  await page.getByRole('button', { name: 'Submit answers' }).click()
  const again = page.getByRole('button', { name: 'Try again with new questions' })
  await again.scrollIntoViewIfNeeded()
  const row = page.locator('.cx-review li').first()
  const [icon, label] = await Promise.all([row.locator('.cx-rvn').boundingBox(), row.getByText('Question 1', { exact: true }).boundingBox()])
  expect(label!.x - icon!.x - icon!.width).toBeLessThan(20)
  // long enough for Orbi to have said its line
  for (let i = 0; i < 8; i++) {
    await page.waitForTimeout(250)
    const over = await page.evaluate(() => {
      const b = document.querySelector('#bubble.show')?.getBoundingClientRect()
      return b ? [...document.querySelectorAll('.cx-content .cx-btn')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > b.left && r.left < b.right && r.bottom > b.top && r.top < b.bottom }).map((e) => e.textContent) : []
    })
    if (i > 1) expect(over).toEqual([])
  }
  await again.click()
  await expect(page.getByRole('button', { name: 'Submit answers' })).toBeVisible()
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

test('seven questions lead to recommendations with reasons, and changing an answer changes them', async ({ page }) => {
  await page.goto(at('/login'))
  await signUp(page, 'Fatima Example')
  await firstAnswers(page, 'Fatima', 'Healthcare')
  await page.getByRole('button', { name: /skip|later|not now/i }).first().click()
  await page.locator('.screen.active').getByRole('button', { name: /Continue/ }).click()

  const pick = async (question: string, ...answers: string[]) => {
    await expect(page.getByRole('heading', { name: question })).toBeVisible()
    for (const a of answers) await page.getByRole(answers.length > 1 ? 'checkbox' : 'radio', { name: a, exact: true }).click()
    if (answers.length > 1) await page.locator('.needs-foot').getByRole('button', { name: 'Continue' }).click()
  }
  await pick('How much have you used AI tools so far?', 'A few times')
  await pick('What do you most want AI to help you do?', 'Write and summarise', 'Make sense of information')
  await pick('What usually goes wrong when you use AI?', 'Answers are wrong or made up')
  await pick('How comfortable are you with technical tools?', 'I avoid them')
  await page.getByRole('button', { name: 'Skip this one' }).click()
  await pick('What information do you work with most?', 'Customer or patient details')
  await pick('What would success look like for you?', 'Save time every day')
  await page.getByRole('button', { name: 'See my dashboard' }).click()

  const reco = page.getByRole('region', { name: 'Recommended for you' })
  await expect(reco.locator('.reco-list > li').first()).toContainText('Prompt engineering')
  await expect(reco).toContainText('It helps when answers are wrong or made up')
  await expect(reco).not.toContainText('Claude Code')
  await page.screenshot({ path: `test-results/dashboard-${test.info().project.name}.png`, fullPage: true })
  await page.evaluate(() => void (document.documentElement.dataset.theme = 'dark'))

  await reco.getByRole('button', { name: 'Change my answers' }).click()
  await page.getByRole('button', { name: /^Technical tools: / }).click()
  await page.getByRole('radio', { name: 'I code for a living' }).click()
  await page.getByRole('button', { name: /^AI should help me: / }).click()
  await page.getByRole('checkbox', { name: 'Write and summarise' }).click()
  await page.getByRole('checkbox', { name: 'Make sense of information' }).click()
  await page.getByRole('checkbox', { name: 'Build an app or tool' }).click()
  await page.waitForTimeout(700)
  await page.screenshot({ path: `test-results/question-${test.info().project.name}.png` })
  await page.locator('.needs-foot').getByRole('button', { name: 'Continue' }).click()
  await page.getByRole('button', { name: 'See my dashboard' }).click()
  await expect(reco.locator('.reco-list > li').first()).toContainText(/Claude Code|Antigravity/)

  // still there after coming back
  await page.reload()
  await expect(reco.locator('.reco-list > li').first()).toContainText(/Claude Code|Antigravity/)
})

test('on a shared computer, the next person does not see what the last one was typing', async ({ page, context }) => {
  await page.goto(at('/login'))
  await signUp(page, 'Dana Example')
  await page.goto(at('/library'))
  await page.locator(`a[href="/module/${MODULE.agents}"]`).click()
  await page.getByRole('button', { name: 'Skip the pre-check' }).click()
  const openPractice = async () => {
    const menu = page.getByRole('button', { name: 'Open the module menu' })
    if (await menu.isVisible()) await menu.click()
    await page.getByRole('button', { name: /Guided practice/ }).first().click()
  }
  await openPractice()
  await page.locator('textarea').first().fill('Dana wrote something private here')
  await page.evaluate(() => sessionStorage.setItem('nkl-mission-test', 'private'))
  // the page is never reloaded from here on: that alone would clear it
  await page.evaluate(() => void Object.assign(window, { samePage: true }))

  const menu = page.getByRole('button', { name: 'Open the module menu' })
  if (await menu.isVisible()) await menu.click()
  await page.getByRole('link', { name: 'Back to Library' }).click()
  const hubMenu = page.getByRole('button', { name: 'Open the menu' })
  await expect(page.getByRole('heading', { name: 'Library', level: 1 })).toBeVisible()
  if (await hubMenu.isVisible()) await hubMenu.click()
  await page.getByRole('link', { name: 'My path' }).first().click()
  const brief = page.locator('a[href^="/capstone/"]').first()
  await brief.waitFor()
  // the sign-in runs out, and the next link leads to the sign-in page
  await context.clearCookies()
  await brief.click()
  await page.waitForURL(/login/)
  await signUp(page, 'Eli Example')
  expect(await page.evaluate(() => sessionStorage.getItem('nkl-mission-test'))).toBeNull()
  await page.locator('#startBtn').click()
  await page.locator('#skipAll').click()
  await page.getByRole('link', { name: /library/i }).first().click()
  await page.locator(`a[href="/module/${MODULE.agents}"]`).click()
  // on a phone the module's menu is still open, as Dana left it
  await expect(page.getByRole('button', { name: 'Skip the pre-check' })).toBeVisible()
  const close = page.getByRole('button', { name: 'Close the module menu' })
  if (await close.isVisible()) await close.click()
  await page.getByRole('button', { name: 'Skip the pre-check' }).click()
  await openPractice()
  await expect(page.locator('textarea').first()).not.toHaveValue(/Dana/)
  expect(await page.evaluate(() => 'samePage' in window)).toBe(true)
})

test('staff open the Studio and preview a module', async ({ page }) => {
  await page.goto(at('/studio'))
  await signUp(page, 'Chitra Example', process.env.E2E_ADMIN_CODE)
  await expect(page).toHaveURL(/\/studio/)
  await page.goto(at(`/studio/modules/${MODULE.mcp}/preview`))
  await expect(page.getByRole('heading', { name: 'Problem hook', level: 2 })).toBeVisible()
})
