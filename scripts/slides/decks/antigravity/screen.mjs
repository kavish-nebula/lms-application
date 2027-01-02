/** A small picture of a page, for a scene's `data`. Rows are words, or [words, 'button' | 'box' | 'fault' | 'wide']; a wide one runs off the edge. */
export function screen(title, rows) {
  const row = (r) => {
    const [text, kind] = Array.isArray(r) ? r : [r]
    const look = {
      button: 'background:var(--teal);color:#fff;text-align:center;font-weight:600',
      box: 'border:2px dashed var(--plum);color:var(--plum);font-weight:600;text-align:center',
      fault: 'background:color-mix(in srgb, var(--rust) 14%, var(--surface));color:var(--rust);font-weight:600',
      wide: 'width:150%;border:3px solid var(--rust);color:var(--rust);font-weight:600;white-space:nowrap',
    }[kind] ?? 'background:var(--surface-2);color:var(--ink-2)'
    return `<div style="box-sizing:border-box;padding:13px 16px;border-radius:14px;font-size:25px;line-height:1.25;${look}">${text}</div>`
  }
  return `<div style="align-self:stretch;width:100%;display:flex;flex-direction:column;gap:13px"><div style="width:84px;height:8px;border-radius:4px;background:var(--line);margin:0 auto 4px"></div><b style="font-size:29px;color:var(--teal)">${title}</b>${rows.map(row).join('')}</div>`
}
