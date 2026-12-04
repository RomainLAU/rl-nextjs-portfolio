// No dependencies. Clock, Figma-style cursor, selection and moving, ciao
;(() => {
  const root = document.documentElement
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const finePointer = matchMedia('(pointer: fine)').matches

  /* Local time in Orléans */
  const clock = document.querySelector('[data-clock]')
  const fmt = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' })
  const tick = () => (clock.textContent = fmt.format(new Date()))
  tick()
  setInterval(tick, 30000)

  /* Cursor "Vous" / "You" (label comes from <html data-you>) */
  const cursor = document.querySelector('.cursor')
  const label = cursor.querySelector('span')
  if (finePointer) {
    root.classList.add('has-cursor')
    addEventListener('pointermove', (e) => {
      cursor.style.transform = `translate(${e.clientX - 2}px, ${e.clientY - 2}px)`
      cursor.classList.add('is-on')
      const hint = e.target.closest('[data-hint]')
      label.innerHTML = hint ? hint.dataset.hint : root.dataset.you
    })
    document.addEventListener('pointerleave', () => cursor.classList.remove('is-on'))
  }

  /* Every word of the note becomes selectable (logos and the email stay whole) */
  for (const p of document.querySelectorAll('.note p')) {
    for (const node of [...p.childNodes]) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        node.classList.add('w')
        continue
      }
      const frag = document.createDocumentFragment()
      for (const part of node.textContent.split(/([ \t\n]+)/)) {
        if (!part) continue
        if (/^[ \t\n]+$/.test(part)) frag.append(' ')
        else {
          const w = document.createElement('span')
          w.className = 'w'
          w.textContent = part
          frag.append(w)
        }
      }
      node.replaceWith(frag)
    }
  }
  const words = [...document.querySelectorAll('.w')]

  /* Selection, like in Figma */
  const frame = document.querySelector('.selection')
  const size = frame.querySelector('.selection__size')
  const marquee = document.querySelector('.marquee')
  let selected = new Set()

  const render = () => {
    words.forEach((w) => w.classList.toggle('is-sel', selected.has(w)))
    if (!selected.size) return frame.classList.remove('is-on')
    const rects = [...selected].map((w) => w.getBoundingClientRect())
    const l = Math.min(...rects.map((r) => r.left)) - 4
    const t = Math.min(...rects.map((r) => r.top)) - 2
    const r = Math.max(...rects.map((r) => r.right)) + 4
    const b = Math.max(...rects.map((r) => r.bottom)) + 2
    Object.assign(frame.style, { left: `${l}px`, top: `${t}px`, width: `${r - l}px`, height: `${b - t}px` })
    size.textContent = `${Math.round(r - l)} × ${Math.round(b - t)}`
    frame.classList.add('is-on')
  }

  const hits = (box) =>
    words.filter((w) => {
      const r = w.getBoundingClientRect()
      return r.right > box.l && r.left < box.r && r.bottom > box.t && r.top < box.b
    })

  /* Moving, like in Figma: each word keeps its own offset (CSS `translate`) */
  const offsets = new Map()
  const tidy = document.querySelector('[data-tidy]')
  const place = (w) => {
    const [x, y] = offsets.get(w) || [0, 0]
    w.style.translate = x || y ? `${x}px ${y}px` : ''
    w.classList.toggle('is-moved', !!(x || y))
  }
  const move = (group, dx, dy) => {
    group.forEach((w) => {
      const [x, y] = offsets.get(w) || [0, 0]
      offsets.set(w, [x + dx, y + dy])
      place(w)
    })
    tidy.hidden = ![...offsets.values()].some(([x, y]) => x || y)
    render()
  }

  // mode: null (not decided yet), 'move' (dragging words) or 'marquee' (drawing a selection)
  let start = null
  let mode = null
  let justDragged = false

  addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    start = {
      x: e.clientX,
      y: e.clientY,
      last: [e.clientX, e.clientY],
      shift: e.shiftKey,
      base: new Set(selected),
      touch: e.pointerType === 'touch',
      word: e.target.closest('.w'),
    }
    mode = null
  })

  addEventListener('pointermove', (e) => {
    if (!start) return
    if (!mode) {
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) < 5) return
      if (start.word) {
        // dragging a selected word moves the whole selection; otherwise just that word
        if (!selected.has(start.word)) selected = start.shift ? new Set([...selected, start.word]) : new Set([start.word])
        mode = 'move'
        root.classList.add('is-moving')
      } else if (!start.touch) {
        mode = 'marquee'
      } else {
        start = null
        return
      }
    }
    if (mode === 'move') {
      move(selected, e.clientX - start.last[0], e.clientY - start.last[1])
      start.last = [e.clientX, e.clientY]
      return
    }
    const box = {
      l: Math.min(start.x, e.clientX),
      t: Math.min(start.y, e.clientY),
      r: Math.max(start.x, e.clientX),
      b: Math.max(start.y, e.clientY),
    }
    Object.assign(marquee.style, { left: `${box.l}px`, top: `${box.t}px`, width: `${box.r - box.l}px`, height: `${box.b - box.t}px` })
    marquee.classList.add('is-on')
    // the selection follows the marquee live; Shift adds to what was already selected
    selected = new Set([...(start.shift ? start.base : []), ...hits(box)])
    render()
  })

  addEventListener('pointerup', (e) => {
    if (!start) return
    const { shift, word } = start
    const wasDrag = !!mode
    start = null
    mode = null
    root.classList.remove('is-moving')
    marquee.classList.remove('is-on')
    if (wasDrag) {
      justDragged = true
      setTimeout(() => (justDragged = false))
      return
    }
    if (word) {
      if (shift) selected.has(word) ? selected.delete(word) : selected.add(word)
      else selected = new Set([word])
      render()
    } else if (!e.target.closest('a, button')) {
      selected.clear()
      render()
      ciao(e.clientX, e.clientY)
    }
  })

  // a drag that ends on a link must not open it
  addEventListener('click', (e) => justDragged && (e.preventDefault(), e.stopPropagation()), true)

  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      selected.clear()
      render()
      return
    }
    // arrow keys nudge the selection, Shift for bigger steps (Figma: 1px / 10px)
    const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
    if (dir && selected.size) {
      e.preventDefault()
      const step = e.shiftKey ? 10 : 1
      move(selected, dir[0] * step, dir[1] * step)
    }
  })

  // "Ranger": everything glides back into place
  tidy.addEventListener('click', () => {
    root.classList.add('is-tidying')
    selected.clear()
    offsets.clear()
    words.forEach(place)
    render()
    tidy.hidden = true
    setTimeout(() => root.classList.remove('is-tidying'), 700)
  })

  addEventListener('resize', render)
  // no native drag ghost / text selection while selecting or moving
  addEventListener('dragstart', (e) => e.preventDefault())

  /* Click in the empty space: ciao */
  function ciao(x, y) {
    if (reduced || document.querySelectorAll('.ciao').length > 12) return
    const k = document.createElement('span')
    k.className = 'ciao'
    k.textContent = 'ciao 👋'
    k.style.left = `${x}px`
    k.style.top = `${y}px`
    k.style.setProperty('--r', `${Math.round(Math.random() * 30 - 12)}deg`)
    k.addEventListener('animationend', () => k.remove())
    document.body.appendChild(k)
  }
})()
