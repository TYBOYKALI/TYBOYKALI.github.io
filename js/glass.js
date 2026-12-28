(() => {
  const player = document.querySelector('#music-player')
  if (player) {
    const toggle = document.createElement('button')
    toggle.id = 'player-fold'
    toggle.type = 'button'
    const fold = collapsed => {
      player.classList.toggle('folded', collapsed)
      toggle.textContent = collapsed ? '♫' : '−'
      toggle.title = collapsed ? '展开播放器' : '收起播放器'
      toggle.setAttribute('aria-label', toggle.title)
      toggle.setAttribute('aria-expanded', String(!collapsed))
    }
    fold(matchMedia('(max-width: 1200px)').matches)
    toggle.onclick = () => fold(!player.classList.contains('folded'))
    player.append(toggle)
  }

  const button = document.querySelector('#scene-switch')
  if (!button) return
  const header = document.documentElement
  const images = new URL('../images/', document.currentScript.src)
  const label = () => {
    button.title = header.classList.contains('ridge') ? '切换到海岸' : '切换到山脊'
    button.setAttribute('aria-label', button.title)
  }
  const change = async ridge => {
    button.disabled = true
    const photo = new Image()
    photo.src = new URL(ridge ? 'ridge.jpg' : 'coast.jpg', images)
    try {
      await photo.decode()
      header.classList.toggle('ridge', ridge)
      label()
      try { localStorage.setItem('blog-scene', ridge ? 'ridge' : 'coast') } catch {}
    } catch {
      button.title = '背景加载失败，点击重试'
    } finally {
      button.disabled = false
    }
  }
  button.hidden = false
  label()
  button.onclick = () => change(!header.classList.contains('ridge'))

})()


// One reflection per pointer, on the innermost glass surface.
;(() => {
  const motion = matchMedia('(any-hover: hover) and (prefers-reduced-motion: no-preference)')
  const surfaces = [
    '#nav', '#site_social_icons > *', '.recent-post-item', '.card-widget',
    '.card-category-list-link', '.card-archive-list-link', '#card-info-btn',
    '.card-tag-cloud a', '.toc-link', '.post-meta__tags', '.pagination-related',
    '#music-player', '#music-player button', '#player-playlist .pl-item',
    '#pagination .page-number', '#page .flink-list-item', '#rightside button'
  ].join(',')
  let active, frame, x, y
  function clear() {
    cancelAnimationFrame(frame)
    frame = 0
    active?.classList.remove('glass-lit')
    active = null
  }
  function paint() {
    frame = 0
    const next = document.elementFromPoint(x, y)?.closest(surfaces)
    if (active !== next) {
      clear()
      active = next
    }
    if (!active) return
    const rect = active.getBoundingClientRect()
    active.style.setProperty('--shine-x', (x - rect.left) + 'px')
    active.style.setProperty('--shine-y', (y - rect.top) + 'px')
    active.classList.add('glass-lit')
  }
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !motion.matches) return
    x = event.clientX
    y = event.clientY
    if (!frame) frame = requestAnimationFrame(paint)
  }, { passive: true })
  document.addEventListener('pointerleave', clear)
  window.addEventListener('blur', clear)
  window.addEventListener('scroll', clear, { passive: true, capture: true })
  motion.addEventListener('change', clear)
})()
