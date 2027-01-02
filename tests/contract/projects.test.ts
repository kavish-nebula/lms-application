import { beforeAll, describe, expect, inject, test } from 'vitest'
import { capstoneRecord, testOut } from './course'
import { admin, demoVisitor, learner, visitor, type Person } from './people'

const project: string = capstoneRecord.id
const { milestones, rubric } = capstoneRecord.live.doc
const work = (part: string, more: Record<string, string | File>) => {
  const form = new FormData()
  for (const [k, v] of Object.entries({ part, ...more })) form.set(k, v)
  return form
}
const handIn = (p: Person, part: string, more: Record<string, string | File> = { kind: 'text', text: 'A write-up that is long enough to be read.' }) => p.call('POST', '/api/capstone/{id}', { params: { id: project }, form: work(part, more) })
const see = async (p: Person) => (await p.call('GET', '/api/capstone/{id}', { params: { id: project } })).body

/** A learner on the project, with the modules of the first `n` milestones finished. */
async function onProject(n: number, p?: Person) {
  p ??= await learner()
  await p.call('POST', '/api/path', { body: { capstoneId: project } })
  for (const m of milestones.slice(0, n)) for (const id of m.moduleIds) await testOut(p, id)
  return p
}
/** The reviewer's side: find what this learner handed in, and decide on it. */
async function find(reviewer: Person, p: Person, part: string) {
  const { submissions } = (await reviewer.call('GET', '/api/studio/submissions')).body
  return submissions.find((s: { learnerName: string; part: string }) => s.learnerName === p.name && s.part === part)
}
const decide = (reviewer: Person, id: string, body: object) => reviewer.call('POST', '/api/studio/submissions/{id}', { params: { id }, body })

let reviewer: Person
beforeAll(async () => void (reviewer = await admin()))

describe('GET /api/capstone/{id}', () => {
  // target-changes.md: the backend shows the course to people who are in, the web app to anyone
  const somebody = () => (inject('backend') ? demoVisitor() : visitor())
  test('the brief can be read before choosing the project', async () => {
    const body = await see(somebody())
    expect(body).toMatchObject({ onPath: false, final: { open: false } })
    expect(body.milestones).toHaveLength(milestones.length)
  })
  test('there is no such project', async () => {
    expect((await somebody().call('GET', '/api/capstone/{id}', { params: { id: 'cap-0000000000' } })).status).toBe(404)
  })
})

describe('POST /api/capstone/{id}', () => {
  test('a milestone stays closed until its modules are finished', async () => {
    const p = await onProject(1)
    expect((await see(p)).milestones.map((m: { open: boolean }) => m.open)).toEqual([true, false, false])
    expect((await handIn(p, milestones[1].key)).status).toBe(409)
    expect((await handIn(p, 'final')).status).toBe(409)
    expect((await handIn(p, 'no-such-part')).status).toBe(404)
  })
  test('somebody who has not chosen the project is refused', async () => {
    expect((await handIn(await learner(), milestones[0].key)).status).toBe(409)
  })
  test('each kind of work is checked', async () => {
    const p = await onProject(1)
    const part = milestones[0].key
    const refused: Record<string, string | File>[] = [
      { kind: 'text', text: 'Too short.' },
      { kind: 'link', link: 'http://example.test/work' },
      { kind: 'file', file: new File(['<script>'], 'work.html') },
      { kind: 'file' },
      { kind: 'something' },
    ]
    for (const more of refused) expect((await handIn(p, part, more)).status).toBe(400)
    expect((await handIn(p, part, { kind: 'link', link: 'https://example.test/work' })).status).toBe(200)
  })
  test('a file over 10 MB is refused', async () => {
    const p = await onProject(1)
    const r = await handIn(p, milestones[0].key, { kind: 'file', file: new File([new Uint8Array(10.5 * 1024 * 1024)], 'big.zip') })
    expect(r.status).toBe(413)
  })
  test('ten hand-ins can wait for one review', async () => {
    const p = await onProject(1)
    for (let i = 0; i < 10; i++) expect((await handIn(p, milestones[0].key)).status).toBe(200)
    expect((await handIn(p, milestones[0].key)).status).toBe(409)
  })
  // target-changes.md, "Accounts and demo visitors": a demo visitor can hand work in today
  test('a demo visitor can hand in today', async () => {
    expect((await handIn(await onProject(1, demoVisitor()), milestones[0].key)).status).toBe(200)
  })
})

describe('GET /api/submission/{id}/file/{n}', () => {
  test('only the learner and staff can download a file', async () => {
    const p = await onProject(1)
    await handIn(p, milestones[0].key, { kind: 'file', file: new File(['name,total\nA,1\n'], 'My results.csv', { type: 'text/csv' }) })
    const { id } = await find(reviewer, p, milestones[0].key)
    const get = (who: Person, n = 1) => who.call<ArrayBuffer>('GET', '/api/submission/{id}/file/{n}', { params: { id, n } })
    for (const who of [p, reviewer]) {
      const r = await get(who)
      expect(new TextDecoder().decode(r.body)).toBe('name,total\nA,1\n')
      expect(r.headers.get('content-disposition')).toBe('attachment; filename="My-results.csv"')
      expect(r.headers.get('content-type')).toBe('application/octet-stream')
    }
    for (const who of [await learner(), visitor()]) expect((await get(who)).status).toBe(404)
    expect((await get(p, 2)).status).toBe(404)
  })
})

describe('/api/studio/submissions/{id}', () => {
  test('there is no such hand-in', async () => {
    expect((await reviewer.call('GET', '/api/studio/submissions/{id}', { params: { id: 'sub-00000000000000000000' } })).status).toBe(404)
  })
  test('asking for changes needs a reason, and the learner can hand in again', async () => {
    const p = await onProject(1)
    const part = milestones[0].key
    await handIn(p, part)
    const { id } = await find(reviewer, p, part)
    const detail = (await reviewer.call('GET', '/api/studio/submissions/{id}', { params: { id } })).body
    expect(detail.submission).toMatchObject({ learnerName: p.name, learnerId: '', status: 'submitted' })
    expect((await decide(reviewer, id, { status: 'needs_changes', feedback: 'short' })).status).toBe(400)
    expect((await decide(reviewer, id, { status: 'perhaps' })).status).toBe(400)
    expect((await decide(reviewer, id, { status: 'needs_changes', feedback: 'Please show how you checked it.' })).status).toBe(200)
    expect((await decide(reviewer, id, { status: 'meets' })).status).toBe(409)
    expect((await see(p)).milestones[0].work.reviews[0].feedback).toBe('Please show how you checked it.')

    await handIn(p, part)
    // the reviewer still had the first attempt on screen
    expect((await decide(reviewer, id, { status: 'meets', attempt: 1 })).status).toBe(409)
    expect((await decide(reviewer, id, { status: 'meets', attempt: 2 })).status).toBe(200)
    expect((await handIn(p, part)).status).toBe(409)
  })
  test('nobody reviews their own work', async () => {
    const p = await onProject(1, await admin())
    await handIn(p, milestones[0].key)
    const { id } = await find(p, p, milestones[0].key)
    expect((await decide(p, id, { status: 'meets' })).status).toBe(403)
  })
  test('from the first milestone to a certificate anyone can check', async () => {
    const p = await onProject(milestones.length)
    for (const m of milestones) {
      expect((await handIn(p, 'final')).status).toBe(409)
      await handIn(p, m.key)
      await decide(reviewer, (await find(reviewer, p, m.key)).id, { status: 'meets' })
    }
    expect((await handIn(p, 'final')).status).toBe(200)
    const { id } = await find(reviewer, p, 'final')
    const rows = Object.fromEntries(rubric.map((r: { key: string }) => [r.key, true]))
    expect((await decide(reviewer, id, { status: 'meets', rubric: { ...rows, [rubric[0].key]: false } })).status).toBe(400)
    expect((await see(p)).final.certificateId).toBeNull()
    expect((await decide(reviewer, id, { status: 'meets', rubric: rows })).status).toBe(200)

    const { certificateId } = (await see(p)).final
    const { certificate } = (await visitor().call('GET', '/api/certificate/{id}', { params: { id: certificateId } })).body
    expect(certificate).toMatchObject({ learnerName: p.name, reviewedBy: reviewer.name, capstoneId: project })
    expect(certificate.modules).toHaveLength(5)
    expect(JSON.stringify(certificate)).not.toContain(p.email)
  })
})

test('GET /api/certificate/{id}: there is no such certificate', async () => {
  expect((await visitor().call('GET', '/api/certificate/{id}', { params: { id: 'cert-00000000000000000000' } })).status).toBe(404)
})
