/* What our emails say. Plain words, no pictures, nothing to click: a code that is typed cannot be a harmful link. */

export interface Message {
  subject: string
  text: string
  html: string
}

const page = (parts: string[]) =>
  `<!doctype html><html lang="en"><body style="margin:0;padding:32px 16px;background:#f4f4fb;font-family:Arial,sans-serif;color:#1d1b33"><div style="max-width:440px;margin:0 auto;padding:32px;background:#fff;border-radius:20px;font-size:16px;line-height:1.5"><p style="margin:0 0 20px;font-weight:bold">Nebula KnowLab</p>${parts.join('')}</div></body></html>`
const p = (text: string) => `<p style="margin:0 0 16px">${text}</p>`
const big = (code: string) => `<p style="margin:0 0 16px;font-size:34px;font-weight:bold;letter-spacing:8px">${code}</p>`

export function codeMessage(purpose: 'sign_in' | 'change_email', code: string): Message {
  const what = purpose === 'sign_in' ? 'Your sign-in code is:' : 'To use this address for your account, type this code:'
  const life = 'It works once, for 10 minutes, in the browser where you asked for it.'
  const care = 'We will never ask you for this code. If you did not ask for it, ignore this email.'
  return { subject: purpose === 'sign_in' ? 'Your sign-in code' : 'Confirm your new email address', text: `${what}\n\n${code}\n\n${life}\n\n${care}\n\nNebula KnowLab`, html: page([p(what), big(code), p(life), p(care)]) }
}

/** To the old address. It does not name the new one: whoever reads this inbox may not be the person. */
export function emailChangedMessage(): Message {
  const what = 'The email address of your Nebula KnowLab account was changed. This address, and a Google account with it, no longer sign in to it, and all other devices were signed out.'
  const care = 'If this was not you, reply to this email straight away.'
  return { subject: 'Your email address was changed', text: `${what}\n\n${care}\n\nNebula KnowLab`, html: page([p(what), p(care)]) }
}
