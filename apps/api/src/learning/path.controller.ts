import { BadRequestException, Controller, Delete, Get, HttpCode, Param, Post } from '@nestjs/common'
import { ApiOperation } from '@nestjs/swagger'
import { emptyPath } from '@knowlab/shared/learning/paths'
import { nothingToReview } from '@knowlab/shared/learning/review'
import { nothingToRecommend } from '@knowlab/shared/learning/recommend'
import { Anyone, InDemoToo, Json, MaybeMe, Me } from '../core/session.guard.ts'
import { type Learner, Lessons } from './lessons.ts'

/** What to learn: the library, the goal project, what suits this person, and what to go over again. */
@Controller('api')
@InDemoToo()
export class PathController {
  private readonly lessons: Lessons
  constructor(lessons: Lessons) {
    this.lessons = lessons
  }

  @Get('library')
  @ApiOperation({ operationId: 'listLibrary' })
  async library(@Me() me: Learner) {
    return { modules: await this.lessons.run(me, (rules, id) => rules.catalogFor(id)) }
  }

  @Get('recommendations')
  @Anyone()
  @ApiOperation({ operationId: 'getRecommendations' })
  async recommendations(@MaybeMe() me: Learner | null) {
    return me ? this.lessons.run(me, (rules, id) => rules.recommendationsFor(id)) : nothingToRecommend({})
  }

  @Get('capstones')
  @ApiOperation({ operationId: 'listCapstones' })
  projects(@Me() me: Learner) {
    return this.lessons.run(me, (rules, id) => rules.capstoneCards(id))
  }

  /** Without hand-ins: they are in the web app until feature 006, and it adds them. */
  @Get('capstone/:id')
  @ApiOperation({ operationId: 'getCapstone' })
  project(@Me() me: Learner, @Param('id') capstoneId: string) {
    return this.lessons.run(me, (rules, id) => rules.capstoneFor(id, capstoneId))
  }

  @Get('path')
  @Anyone()
  @ApiOperation({ operationId: 'getPath' })
  async path(@MaybeMe() me: Learner | null) {
    return me ? this.lessons.run(me, (rules, id) => rules.pathFor(id)) : emptyPath(null)
  }

  /** Choose or change the goal project. What was learned is kept. */
  @Post('path')
  @HttpCode(200)
  @ApiOperation({ operationId: 'choosePath' })
  choose(@Me() me: Learner, @Json() body: Record<string, unknown>) {
    return this.lessons.run(me, (rules, id) => rules.choosePath(id, body.capstoneId))
  }

  @Delete('path')
  @Anyone()
  @ApiOperation({ operationId: 'leavePath' })
  async leave(@MaybeMe() me: Learner | null) {
    return me ? this.lessons.run(me, (rules, id) => rules.leavePath(id)) : emptyPath(null)
  }

  @Get('review')
  @Anyone()
  @ApiOperation({ operationId: 'getReviews' })
  async reviews(@MaybeMe() me: Learner | null) {
    return me ? this.lessons.run(me, (rules, id) => rules.reviewFor(id)) : nothingToReview
  }

  /** Answer one question, or say that a review is done. */
  @Post('review')
  @HttpCode(200)
  @ApiOperation({ operationId: 'postReview' })
  async review(@Me() me: Learner, @Json() body: Record<string, unknown>) {
    if (body.type === 'answer') return { result: await this.lessons.run(me, (rules, id) => rules.answerReview(id, body.moduleId, body.itemId, body.optionId)) }
    if (body.type === 'done') return this.lessons.run(me, (rules, id) => rules.finishReview(id, body.moduleId, body.day))
    throw new BadRequestException('Unknown action.')
  }
}
