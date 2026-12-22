// Lets the scripts load the app's own TypeScript files, which import each other without a file ending.
//   import './ts.mjs'   (then use `await import('../lib/library/….ts')`)
import { registerHooks } from 'node:module'

registerHooks({
  resolve(specifier, context, next) {
    if (/^\.\.?\//.test(specifier) && !/\.\w+$/.test(specifier) && context.parentURL?.endsWith('.ts')) return next(`${specifier}.ts`, context)
    return next(specifier, context)
  },
})
