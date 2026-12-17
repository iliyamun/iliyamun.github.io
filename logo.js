(() => {
  const logo = document.querySelector('.brand svg')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  if (!logo.pauseAnimations) return

  // The four-second loop holds the completed mark from 2.2 to 3.12s.
  // Start just before it unwinds and stop after the next reveal.
  logo.pauseAnimations()
  logo.setCurrentTime(0)
  for (const animation of logo.querySelectorAll('animate')) animation.beginElement()
  let visible = false
  let timer, frame

  function schedule() {
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    logo.setCurrentTime(2.5)
    frame = null
    if (!visible || document.hidden || motion.matches) return
    timer = setTimeout(play, 8000 + Math.random() * 16000)
  }

  function play() {
    if (frame != null || motion.matches || document.hidden) return
    clearTimeout(timer)
    const start = performance.now()
    function tick(now) {
      const elapsed = (now - start) / 1000
      if (elapsed >= 3.2) return schedule()
      logo.setCurrentTime(3.12 + elapsed)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }

  logo.closest('.brand').addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' || event.pointerType === 'pen') play()
  })

  schedule()
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .9
    schedule()
  }, {threshold: .9}).observe(logo)
  document.addEventListener('visibilitychange', schedule)
  motion.addEventListener('change', schedule)
})()

