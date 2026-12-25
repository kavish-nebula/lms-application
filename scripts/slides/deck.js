(() => {
  'use strict'
  const $ = (id) => document.getElementById(id)
  const data = JSON.parse($('data').textContent)
  const stage = $('stage')
  const slides = [...document.querySelectorAll('.slide')] // 0 is the cover; slide n uses data[n - 1]
  const last = slides.length - 1
  const audio = new Audio()
  const ahead = new Audio() // fetches the next recording while this one plays
  audio.preload = ahead.preload = 'auto'
  const speeds = [1, 1.25, 1.5, 0.75]
  let speed = 0
  let now = 0
  let playing = false
  let held = 0 // seconds spent on a slide that has no recording
  let tick = 0
  let leaving = 0
  let captions = true
  let broken = false

  /* ── inside the course (?embed) ──
     The page around the slides hears when they play, so only one voice speaks at a time, and gets each
     answer, because the course keeps the record. There a question cannot be skipped, as in the course's
     own steps, unless it was answered before (?answered). */
  const ask = new URLSearchParams(location.search)
  const embed = ask.has('embed') && parent !== window
  let free = !embed || ask.has('answered')
  const tell = (message) => embed && parent.postMessage({ slides: true, ...message }, location.origin)
  if (embed) {
    document.documentElement.classList.add('embed')
    if (ask.get('cc') === '0') captions = false
    $('cc').setAttribute('aria-pressed', captions)
    addEventListener('message', (e) => {
      if (e.source === parent && e.origin === location.origin && e.data === 'pause-slides') pause()
      // the learner switched the course's theme: only the colours change, the voice carries on
      if (e.source === parent && e.origin === location.origin && e.data?.theme) document.documentElement.dataset.theme = e.data.theme
    })
  }
  document.documentElement.classList.toggle('free', free)

  /* ── fit the stage above the player ── */
  const fit = () => {
    const box = stage.parentElement.getBoundingClientRect()
    const k = Math.min(box.width / 1920, box.height / 1080)
    stage.style.transform = `translate(${(box.width - 1920 * k) / 2}px, ${(box.height - 1080 * k) / 2}px) scale(${k})`
  }
  addEventListener('resize', fit)
  fit()

  /* ── one segment a slide ── */
  const segs = data.map((d, i) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.title = d.title
    b.setAttribute('aria-label', `Go to slide ${i + 1}: ${d.title}`)
    b.innerHTML = '<span><i></i></span>'
    b.onclick = () => go(i + 1, true)
    $('segs').append(b)
    return b.querySelector('i')
  })

  const info = () => data[now - 1]
  const hasQuestion = () => slides[now].querySelector('.quiz:not(.done)')
  const time = () => (info()?.audio && !broken ? audio.currentTime : held)
  const length = () => (info()?.audio ? audio.duration || info().caps.at(-1)[0] + 4 : info()?.hold || 0)

  /* ── show what the voice has reached ── */
  function paint(t) {
    const s = slides[now]
    const timed = [...s.querySelectorAll('[data-at]')]
    let newest = -1
    for (const el of timed) {
      const on = t >= Number(el.dataset.at)
      el.classList.toggle('on', on)
      if (on && el.matches('.mk')) newest = Math.max(newest, Number(el.dataset.at))
    }
    for (const el of timed) if (el.matches('.mk, .ln')) el.classList.toggle('now', newest >= 0 && Number(el.dataset.at) === newest)
    const code = s.querySelector('.code')
    if (code) {
      const lit = [...s.querySelectorAll('.note.on[data-from]')].at(-1)
      const same = lit ? [...s.querySelectorAll('.note.on[data-from]')].filter((n) => n.dataset.at === lit.dataset.at) : []
      code.classList.toggle('focus', !!lit)
      for (const l of code.querySelectorAll('[data-line]')) l.classList.toggle('lit', same.some((n) => +l.dataset.line >= +n.dataset.from && +l.dataset.line <= +n.dataset.to))
    }
    const caps = info()?.caps
    const line = captions && caps && caps.findLast(([at]) => t >= at)
    $('cap').hidden = !line
    if (line && $('cap').textContent !== line[1]) $('cap').textContent = line[1]
    segs.forEach((el, i) => (el.style.width = i < now - 1 ? '100%' : i > now - 1 ? '0' : `${Math.min(100, (t / (length() || 1)) * 100)}%`))
  }

  function loop(at) {
    if (!playing) return
    const d = info()
    if (d && !d.audio && d.hold) {
      held += ((at - (tick || at)) / 1000) * speeds[speed]
      tick = at
      if (held >= d.hold) return go(now + 1, true)
    }
    paint(time())
    requestAnimationFrame(loop)
  }

  function setPlaying(on) {
    if (playing !== on) tell({ playing: on })
    playing = on
    document.body.classList.toggle('playing', on)
    $('play').setAttribute('aria-label', on ? 'Pause' : 'Play')
    tick = 0
    if (on) requestAnimationFrame(loop)
  }

  function play() {
    clearTimeout(leaving)
    if (now === 0) return go(1, true)
    const d = info()
    if (!d.audio && !d.hold) return
    if (d.audio) {
      if (audio.ended) return hasQuestion() ? go(now, true) : go(now + 1, true)
      audio.playbackRate = speeds[speed]
      audio.play().then(() => setPlaying(true), (e) => { if (e.name !== 'AbortError') setPlaying(false) })
    } else setPlaying(true)
  }
  function pause() {
    clearTimeout(leaving)
    audio.pause()
    setPlaying(false)
  }

  function go(to, start) {
    clearTimeout(leaving)
    audio.pause()
    setPlaying(false)
    to = Math.max(0, Math.min(last, to))
    const waiting = free ? -1 : slides.findIndex((s) => s.querySelector('.quiz:not(.done)'))
    if (waiting >= 0 && to > waiting) {
      // stay on (or go to) the question; if it is already open, show all of it
      if (now === waiting) return paint(Infinity)
      to = waiting
    }
    now = to
    held = 0
    broken = false
    slides.forEach((s, i) => s.classList.toggle('active', i === now))
    const d = info()
    if (d?.audio) {
      audio.src = d.audio
      const after = data.slice(now).find((x) => x.audio)
      if (after) ahead.src = after.audio
    }
    paint(0)
    $('where').textContent = now ? `${now} of ${last}` : ''
    $('prev').disabled = now === 0
    $('next').disabled = now === last
    $('play').disabled = now === last
    history.replaceState(null, '', now ? `#${now}` : location.pathname + location.search)
    if (start) play()
  }

  audio.addEventListener('ended', () => {
    setPlaying(false)
    paint(Infinity)
    if (!hasQuestion()) leaving = setTimeout(() => go(now + 1, true), 900)
  })
  audio.addEventListener('error', () => {
    if (!info()?.audio) return
    // no recording: show the whole slide and its words, and let the learner move on by hand
    broken = true
    setPlaying(false)
    paint(Infinity)
    $('cap').hidden = false
    $('cap').textContent = 'The sound for this slide could not be loaded. Use the arrows to carry on.'
  })

  /* ── pause questions ── */
  for (const ask of document.querySelectorAll('.quiz')) {
    ask.addEventListener('click', (e) => {
      const b = e.target.closest('.opts button')
      if (!b || ask.classList.contains('done')) return
      ask.classList.add('done')
      const ok = b.dataset.ok === '1'
      tell({ step: now - 1, answer: b.textContent })
      for (const o of ask.querySelectorAll('.opts button')) {
        o.disabled = true
        if (o.dataset.ok === '1') o.classList.add('right')
      }
      if (!ok) b.classList.add('wrong')
      pause()
      ask.querySelector('.why').textContent = `${ok ? 'Yes.' : 'Not quite.'} ${b.dataset.why}`
      $('next').focus()
    })
  }

  /* ── controls ── */
  const toggle = () => (playing ? pause() : play())
  const captionsOnOff = () => {
    captions = !captions
    $('cc').setAttribute('aria-pressed', captions)
    paint(audio.ended ? Infinity : time())
  }
  const fullScreen = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())
  $('start').onclick = () => go(1, true)
  $('again').onclick = () => {
    free = true
    document.documentElement.classList.add('free')
    for (const ask of document.querySelectorAll('.quiz.done')) {
      ask.classList.remove('done')
      ask.querySelector('.why').textContent = ''
      for (const o of ask.querySelectorAll('button')) { o.disabled = false; o.classList.remove('right', 'wrong') }
    }
    go(1, true)
  }
  $('play').onclick = toggle
  $('prev').onclick = () => go(now - 1, true)
  $('next').onclick = () => go(now + 1, true)
  $('cc').onclick = captionsOnOff
  $('full').onclick = fullScreen
  $('speed').onclick = () => {
    speed = (speed + 1) % speeds.length
    audio.playbackRate = speeds[speed]
    $('speed').textContent = `${speeds[speed]}×`
  }
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const onButton = e.target.closest?.('button')
    if (e.key === ' ' && !onButton) toggle()
    else if (e.key === 'ArrowRight' || e.key === 'PageDown') go(now + 1, true)
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(now - 1, true)
    else if (e.key === 'Home') go(1, true)
    else if (e.key === 'c' || e.key === 'C') captionsOnOff()
    else if (e.key === 'f' || e.key === 'F') fullScreen()
    else return
    e.preventDefault()
  })
  let touch = null
  stage.addEventListener('touchstart', (e) => (touch = [e.touches[0].clientX, e.touches[0].clientY]), { passive: true })
  stage.addEventListener('touchend', (e) => {
    if (!touch) return
    const dx = e.changedTouches[0].clientX - touch[0]
    const dy = e.changedTouches[0].clientY - touch[1]
    touch = null
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(now + (dx < 0 ? 1 : -1), true)
  })

  // a link such as index.html#12 opens on that slide, paused (browsers allow sound only after a click)
  go(Number(/^#(\d+)$/.exec(location.hash)?.[1] ?? 0), false)
  window.deck = { go, audio, paint, get now() { return now } }
})()
