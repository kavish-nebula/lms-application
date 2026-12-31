import { randomBytes } from 'node:crypto'
import { expect, test as base, type Page } from '@playwright/test'
import { editionDoc, MODULE, publishedDoc, solution } from '../tests/contract/course'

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
async function firstAnswers(page: Page, name: string, field: string, named = false) {
  await page.waitForLoadState('networkidle')
  await page.locator('#startBtn').click()
  // whoever made an account has given their name already
  if (named) await expect(page.getByText(`Nice to meet you, ${name}`)).toBeVisible()
  else {
    await page.locator('#nameInput').fill(name)
    await page.locator('#nameInput').press('Enter')
  }
  await page.locator('#fieldGrid .ocard', { hasText: field }).click()
  await page.locator('#roleGrid .ocard').first().click()
  await expect(page.locator('.screen.active textarea, .screen.active input').first()).toBeVisible()
}

/** Goes to a stage through the lesson plan, which is a drawer on a phone. */
async function openStage(page: Page, stage: string) {
  await page.locator('.fx-body').waitFor()
  const show = page.getByRole('button', { name: 'Show the lesson plan' })
  if (await show.isVisible()) await show.click()
  await page.getByRole('navigation', { name: 'Stages' }).getByRole('button', { name: stage, exact: true }).click()
}
/** The open screen may not scroll or be cut off at the side. */
const fits = (page: Page) =>
  page.locator('.fx-body').evaluate((b) => ({ down: b.scrollHeight - b.clientHeight > 4, side: [...b.querySelectorAll('.fx-in *')].filter((e) => !(e as SVGElement).ownerSVGElement && e.getClientRects().length && e.getBoundingClientRect().right > innerWidth + 1).map((e) => e.getAttribute('class') || e.tagName) }))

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
  const next = page.locator('.fx-go')
  await next.click()
  await page.getByText(right.text).click()
  await page.getByRole('button', { name: 'See what happens' }).click()
  // the reason comes from the server, only now
  await expect(page.getByText(right.rationale)).toBeVisible()
  await next.click()
  await expect(page.getByRole('region', { name: 'What this module answers' })).toBeVisible()
  await next.click()
  await expect(page.locator('.fx-kick')).toContainText('Lesson 1')
})

test('the pre-check, a lesson and a failed quiz fit the screen, one question at a time', async ({ page }) => {
  await page.goto(at('/login'))
  await page.getByRole('button', { name: /Try the free demo/ }).click()
  await firstAnswers(page, 'Asha', 'Healthcare')
  await page.goto(at(`/module/${MODULE.mcp}`))
  const kick = page.locator('.fx-kick')

  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await expect(kick).toContainText('Question 1')
  await expect.poll(() => fits(page)).toEqual({ down: false, side: [] })
  await page.goto(at(`/module/${MODULE.mcp}`))
  await page.getByRole('button', { name: 'Skip the pre-check' }).click()

  await openStage(page, 'Concept')
  await page.getByRole('button', { name: 'Step by step' }).click()
  await expect(kick).toContainText('Lesson 1')
  await expect.poll(async () => (await fits(page)).side).toEqual([])

  await openStage(page, 'Quiz')
  await page.getByRole('button', { name: 'Start the quiz' }).click()
  const { variants } = publishedDoc(MODULE.mcp).quiz
  for (let n = 1; n <= variants[0].length; n++) {
    await expect(kick).toContainText(`Question ${n}`)
    await expect.poll(() => fits(page)).toEqual({ down: false, side: [] })
    const shown = (await page.locator('.fx-in').innerText()).trim()
    const wrong = variants.flat().find((v: { prompt: string }) => shown.includes(v.prompt.trim())).options.find((o: { correct: boolean }) => !o.correct)
    await page.locator('.cx-opt', { hasText: wrong.text }).first().click()
  }
  await page.getByRole('button', { name: 'Send my answers' }).click()
  await page.getByRole('button', { name: 'Try new questions' }).click()
  await expect(kick).toContainText('Question 1')
})

test('a new learner who came for the library is asked the first questions, and is remembered', async ({ page }) => {
  await page.goto(at('/library'))
  await expect(page).toHaveURL(/\/login/)
  await signUp(page, 'Bela Example')
  await expect(page).toHaveURL(at('/'))
  await firstAnswers(page, 'Bela', 'Finance', true)
  await expect.poll(async () => (await page.request.get(at('/api/learner'))).json()).toMatchObject({ profile: { name: 'Bela', field: 'finance' } })
  await page.reload()
  await expect.poll(async () => (await page.request.get(at('/api/learner'))).json()).toMatchObject({ profile: { name: 'Bela', field: 'finance' } })
})

test('seven questions lead to recommendations with reasons, and changing an answer changes them', async ({ page }) => {
  await page.goto(at('/login'))
  await signUp(page, 'Fatima Example')
  await firstAnswers(page, 'Fatima', 'Healthcare', true)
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
  await expect(reco).toContainText('You want to make sense of information')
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
  // the writing task opens once the tasks before it are done
  const writing = async () => {
    const tasks = publishedDoc(MODULE.agents).practice as { kind: string; key: string }[]
    const upTo = tasks.findIndex((x) => x.kind === 'write')
    for (const x of tasks.slice(0, upTo)) {
      const r = await page.request.post(at(`/api/module/${MODULE.agents}/event`), { headers: { origin: at('') }, data: { type: 'solve', itemId: `${MODULE.agents}.practice.${x.key}`, value: solution(x) } })
      expect(r.status()).toBe(200)
    }
  }
  await writing()
  await page.reload()
  await openStage(page, 'Guided practice')
  await page.locator('.mx-write textarea').fill('Dana wrote something private here')
  await page.evaluate(() => sessionStorage.setItem('nkl-mission-test', 'private'))
  // the page is never reloaded from here on: that alone would clear it
  await page.evaluate(() => void Object.assign(window, { samePage: true }))

  await page.getByRole('link', { name: 'Save and go back to Library' }).click()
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
  // a field without a version of its own, so both see the very same task
  await firstAnswers(page, 'Eli', 'Education', true)
  await writing()
  // as a link in the page would: loading it again would clear everything anyway
  await page.evaluate(() => (window as unknown as { next: { router: { push(to: string): void } } }).next.router.push('/library'))
  await page.locator(`a[href="/module/${MODULE.agents}"]`).click()
  // the first person's draft must not be there for the next one, who gets as far without a reload
  await openStage(page, 'Guided practice')
  await expect(page.locator('.mx-write textarea')).toBeVisible()
  await expect(page.locator('.mx-write textarea')).not.toHaveValue(/Dana/)
  expect(await page.evaluate(() => 'samePage' in window)).toBe(true)
})

test('staff open the Studio and preview a module', async ({ page }) => {
  await page.goto(at('/studio'))
  await signUp(page, 'Chitra Example', process.env.E2E_ADMIN_CODE)
  await expect(page).toHaveURL(/\/studio/)
  await page.goto(at(`/studio/modules/${MODULE.mcp}/preview`))
  await expect(page.getByRole('region', { name: 'The problem' })).toBeVisible()
})
