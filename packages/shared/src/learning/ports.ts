import type { LearnerProfile } from '../learner-types.ts'
import type { AskReply, CapstoneDoc, LearnerModule, LearnerPath, LogEvent, ModuleDoc, ModuleVersion, PlayerPrefs, ReviewState, SectorId } from '../types.ts'

/* ───────── What the learning rules need from outside ─────────
   The rules in this folder decide everything about learning, and touch no file and no database themselves. Whoever
   runs them says where things are kept: the backend hands them PostgreSQL, the web app without the new sign-in hands
   them its files. */

/** A learner as the rules see them. */
export interface LearnerState {
  id: string
  profile: LearnerProfile | null
  /** module progress, by module id */
  modules?: Record<string, LearnerModule>
  /** Studio preview sandboxes, by module id (never counted as learning) */
  previews?: Record<string, LearnerModule>
  /** player switches the learner changed by hand (the rest follow their answers) */
  prefs?: Partial<PlayerPrefs>
  /** the field they chose to see examples from; absent means their onboarding field decides */
  sector?: SectorId
  /** the field an admin last looked at in a Studio preview */
  previewSector?: SectorId
  /** the chosen goal project and the modules that lead to it */
  path?: LearnerPath | null
  /** spaced reviews done, by module id */
  reviews?: Record<string, ReviewState>
}

/** Something that happened, without its time: the storage adds that. */
export type NewEvent = Omit<LogEvent, 'timestamp'>

export interface LearnerStore {
  get(id: string): Promise<LearnerState | null>
  /** Read, change and write while nobody else changes this learner. What `fn` adds to `events` is saved with it. */
  update<T>(id: string, fn: (rec: LearnerState, events: NewEvent[]) => T): Promise<{ rec: LearnerState; result: T }>
  /** Events that change nothing about the learner. */
  log(...events: NewEvent[]): Promise<void>
}

/** A published module. */
export interface LiveModule {
  id: string
  version: number
  doc: ModuleDoc
  archived: boolean
}

/** A published goal project. */
export interface LiveCapstone {
  id: string
  version: number
  doc: CapstoneDoc
  /** archived ones are hidden from the goal picker, but learners already on one keep it */
  archived: boolean
}

export interface ContentStore {
  liveModule(id: string): Promise<LiveModule | null>
  /** Every module that has a published version (archived ones included, flagged). */
  liveModules(): Promise<LiveModule[]>
  versionOf(id: string, version: number): Promise<Pick<ModuleVersion, 'doc'> | null>
  /** The approved field versions of a published module, each as the whole module. */
  servedEditions(m: LiveModule): Promise<Map<SectorId, ModuleDoc>>
  liveCapstone(id: string): Promise<LiveCapstone | null>
  /** Archived ones left out. */
  liveCapstones(): Promise<LiveCapstone[]>
  /** The Studio's working copy, for a preview. Only where the Studio runs. */
  draft?(id: string): Promise<{ id: string; doc: ModuleDoc; editions: Map<SectorId, ModuleDoc> }>
}

/** Answers a question from the module's own text, or null when it cannot. */
export type AskModel = (about: { learner: string; moduleId: string; version: number; doc: ModuleDoc; sector: SectorId; question: string }) => Promise<AskReply | null>

export interface Ports {
  learners: LearnerStore
  content: ContentStore
  /** Signs a text with a key that only the server knows, as hexadecimal. Made into the option ids learners see, so nobody can work them out. */
  sign(text: string): string
}
