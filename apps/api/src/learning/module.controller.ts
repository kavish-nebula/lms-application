import { BadRequestException, Controller, Delete, Get, HttpCode, Param, Post } from '@nestjs/common'
import { ApiOperation } from '@nestjs/swagger'
import { parseEvent } from '@knowlab/shared/learning/player'
import { InDemoToo, Json, Me } from '../core/session.guard.ts'
import { type Learner, Lessons } from './lessons.ts'

/** One published module, as this learner sees it. Answer keys never leave the server. */
@Controller('api/module/:moduleId')
@InDemoToo()
export class ModuleController {
  private readonly lessons: Lessons
  constructor(lessons: Lessons) {
    this.lessons = lessons
  }

  @Get()
  @ApiOperation({ operationId: 'getModule' })
  open(@Me() me: Learner, @Param('moduleId') moduleId: string) {
    return this.lessons.run(me, (rules, id) => rules.loadModule(id, moduleId))
  }

  @Delete()
  @ApiOperation({ operationId: 'resetModule' })
  startOver(@Me() me: Learner, @Param('moduleId') moduleId: string) {
    return this.lessons.run(me, (rules, id) => rules.resetModule(id, moduleId))
  }

  /** Something the learner did: checked, graded and saved here. */
  @Post('event')
  @HttpCode(200)
  @ApiOperation({ operationId: 'postModuleEvent' })
  event(@Me() me: Learner, @Param('moduleId') moduleId: string, @Json() body: Record<string, unknown>) {
    const ev = parseEvent(body)
    if (!ev) throw new BadRequestException('Unknown or malformed event.')
    return this.lessons.run(me, (rules, id) => rules.handleModuleEvent(id, moduleId, ev))
  }

  /** A question, answered from the module's checked answers. It is not stored. Answers from a model come with feature 009. */
  @Post('ask')
  @HttpCode(200)
  @ApiOperation({ operationId: 'askModule' })
  ask(@Me() me: Learner, @Param('moduleId') moduleId: string, @Json() body: Record<string, unknown>) {
    return this.lessons.run(me, (rules, id) => rules.askModule(id, moduleId, body.question))
  }
}
