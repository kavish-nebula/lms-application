import { BadRequestException, Controller, Get, Put } from '@nestjs/common'
import { ApiOperation } from '@nestjs/swagger'
import { prefsOf } from '@knowlab/shared/learning/player'
import { cleanPrefs, cleanProfile, saveAnswers } from '@knowlab/shared/learning/profile'
import { DEFAULT_PREFS } from '@knowlab/shared/rules'
import { Anyone, InDemoToo, Json, Me, MaybeMe } from '../core/session.guard.ts'
import { type Learner, Lessons } from './lessons.ts'

/** What somebody answered at the start, and the player's settings. */
@Controller('api/learner')
export class LearnerController {
  private readonly lessons: Lessons
  constructor(lessons: Lessons) {
    this.lessons = lessons
  }

  @Get()
  @Anyone()
  @ApiOperation({ operationId: 'getLearnerProfile' })
  async profile(@MaybeMe() me: Learner | null) {
    if (!me) return { profile: null }
    const profile = (await this.lessons.run(me, (rules, id) => rules.learners.get(id)))?.profile ?? null
    // signing in already asked for a name, so the first questions do not ask for it again
    const name = me.person?.name
    return name ? { profile: profile && { ...profile, name: profile.name || name }, name } : { profile }
  }

  @Put()
  @InDemoToo()
  @ApiOperation({ operationId: 'saveLearnerProfile' })
  async saveProfile(@Me() me: Learner, @Json() body: Record<string, unknown>) {
    const profile = cleanProfile(body.profile)
    if (!profile) throw new BadRequestException('Missing profile.')
    await this.lessons.run(me, (rules, id) => rules.learners.update(id, (r) => saveAnswers(r, profile)))
    return { ok: true }
  }

  @Get('prefs')
  @Anyone()
  @ApiOperation({ operationId: 'getPlayerPrefs' })
  async prefs(@MaybeMe() me: Learner | null) {
    const rec = me && (await this.lessons.run(me, (rules, id) => rules.learners.get(id)))
    return { prefs: rec ? prefsOf(rec) : DEFAULT_PREFS }
  }

  @Put('prefs')
  @InDemoToo()
  @ApiOperation({ operationId: 'savePlayerPrefs' })
  async savePrefs(@Me() me: Learner, @Json() body: Record<string, unknown>) {
    const patch = cleanPrefs(body)
    const { rec } = await this.lessons.run(me, (rules, id) => rules.learners.update(id, (r) => void (r.prefs = { ...r.prefs, ...patch })))
    return { prefs: prefsOf(rec) }
  }
}
