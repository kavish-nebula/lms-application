// Lets the scripts load the app's own TypeScript files, which import each other without a file ending.
//   import './ts.mjs'   (then use `await import('../apps/web/lib/library/….ts')`)
// It also understands the app's own "@/…" addresses and its server-only files.
import { registerHooks } from 'node:module'

const root = new URL('../apps/web/', import.meta.url)

registerHooks({
  resolve(specifier, context, next) {
    if (specifier === 'server-only') return { url: 'data:text/javascript,', shortCircuit: true }
    if (specifier.startsWith('@/')) return next(new URL(`${specifier.slice(2)}${/\.\w+$/.test(specifier) ? '' : '.ts'}`, root).href, context)
    if (/^\.\.?\//.test(specifier) && !/\.\w+$/.test(specifier) && context.parentURL?.endsWith('.ts')) return next(`${specifier}.ts`, context)
    return next(specifier, context)
  },
})
