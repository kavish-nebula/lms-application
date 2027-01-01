import { sql, type SQL } from 'drizzle-orm'
import { cleanCapstoneDoc, cleanEditionDoc, cleanModuleDoc } from '@knowlab/shared/clean'
import { mergeEdition, moduleShape } from '@knowlab/shared/editions'
import type { ContentStore, LiveCapstone, LiveModule } from '@knowlab/shared/learning/ports'
import type { CapstoneDoc, EditionDoc, ModuleDoc, SectorId } from '@knowlab/shared/types'
import type { Tx } from './client.ts'

/* The published course, as learners read it. What is published now is asked every time, through views that show it only
   to a live session. The documents themselves never change once published, so each is read once and then kept. */

interface Kept {
  modules: Map<string, { doc: ModuleDoc; shape: string }>
  editions: Map<string, EditionDoc>
  /** a field version laid over its module */
  merged: Map<string, ModuleDoc>
  capstones: Map<string, CapstoneDoc>
}
export const emptyShelf = (): Kept => ({ modules: new Map(), editions: new Map(), merged: new Map(), capstones: new Map() })
export type Shelf = ReturnType<typeof emptyShelf>

type Wanted = { id: string; version: number }
/** Ids come from addresses, and PostgreSQL stops at characters it cannot store. */
const isId = (id: unknown) => typeof id === 'string' && /^[\w-]{1,64}$/.test(id)
const keyOf = (id: string, version: number) => `${id}@${version}`

/** Reads the documents that are not on the shelf yet, all at once. */
async function fetch<T>(tx: Tx, shelf: Map<string, T>, wanted: Wanted[], table: SQL, column: SQL, make: (content: unknown) => T) {
  const missing = wanted.filter((w) => !shelf.has(keyOf(w.id, w.version)))
  if (!missing.length) return
  const pairs = sql.join(missing.map((w) => sql`(${w.id}::text, ${w.version}::int)`), sql`, `)
  const { rows } = await tx.execute<{ id: string; version: number; content: unknown }>(sql`select ${column} as id, version, content from ${table} where (${column}, version) in (${pairs})`)
  for (const r of rows) shelf.set(keyOf(r.id, r.version), make(r.content))
}

const moduleOf = (content: unknown) => {
  const doc = cleanModuleDoc(content)
  return { doc, shape: moduleShape(doc) }
}

export function contentStore(tx: Tx, shelf: Shelf): ContentStore {
  async function modules(only?: string): Promise<LiveModule[]> {
    const { rows } = await tx.execute<{ id: string; status: string; live_version: number }>(sql`select id, status, live_version from published_modules ${only === undefined ? sql`` : sql`where id = ${only}`} order by id`)
    await fetch(tx, shelf.modules, rows.map((r) => ({ id: r.id, version: r.live_version })), sql`module_versions`, sql`module_id`, moduleOf)
    return rows.map((r) => ({ id: r.id, version: r.live_version, doc: shelf.modules.get(keyOf(r.id, r.live_version))!.doc, archived: r.status === 'archived' }))
  }

  async function capstones(only?: string): Promise<LiveCapstone[]> {
    const { rows } = await tx.execute<{ id: string; status: string; live_version: number }>(sql`select id, status, live_version from published_capstones ${only === undefined ? sql`` : sql`where id = ${only}`} order by id`)
    await fetch(tx, shelf.capstones, rows.map((r) => ({ id: r.id, version: r.live_version })), sql`capstone_versions`, sql`capstone_id`, cleanCapstoneDoc)
    return rows.map((r) => ({ id: r.id, version: r.live_version, doc: shelf.capstones.get(keyOf(r.id, r.live_version))!, archived: r.status === 'archived' }))
  }

  return {
    liveModules: () => modules(),
    liveModule: async (id) => (isId(id) ? ((await modules(id))[0] ?? null) : null),
    liveCapstones: async () => (await capstones()).filter((c) => !c.archived),
    liveCapstone: async (id) => (isId(id) ? ((await capstones(id))[0] ?? null) : null),

    async versionOf(id, version) {
      await fetch(tx, shelf.modules, [{ id, version }], sql`module_versions`, sql`module_id`, moduleOf)
      return shelf.modules.get(keyOf(id, version)) ?? null
    },

    async servedEditions(m) {
      const shape = shelf.modules.get(keyOf(m.id, m.version))?.shape ?? moduleShape(m.doc)
      // one that was approved for another shape of the module is not shown: learners get the general version
      const { rows } = await tx.execute<{ id: string; sector: SectorId; live_version: number }>(sql`select id, sector, live_version from live_editions where module_id = ${m.id} and core_shape = ${shape}`)
      await fetch(tx, shelf.editions, rows.map((r) => ({ id: r.id, version: r.live_version })), sql`edition_versions`, sql`edition_id`, cleanEditionDoc)
      return new Map(
        rows.map((r) => {
          const key = keyOf(r.id, r.live_version)
          const at = `${key}|${keyOf(m.id, m.version)}`
          let doc = shelf.merged.get(at)
          if (!doc) shelf.merged.set(at, (doc = mergeEdition(m.doc, shelf.editions.get(key)!)))
          return [r.sector, doc] as const
        }),
      )
    },
  }
}
