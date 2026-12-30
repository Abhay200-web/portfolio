import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/** A headline whose letters scatter with scrolling and move away from the cursor, then settle again. */
export function Scatter({ text }: { text: string }) {
  const ref = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const h = ref.current!
    const section = h.closest('section')!
    const letters = [...h.querySelectorAll<HTMLElement>('.ch')].map((el, i) => ({
      el,
      x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0,
      // A fixed direction per letter, so the scatter looks random but never jumps.
      dx: Math.sin(i * 12.9898), dy: Math.cos(i * 78.233), spin: Math.sin(i * 37.7),
    }))
    const mouse = { x: -9999, y: -9999, speed: 0 }
    let push = 0
    let seen = false
    let last = window.scrollY

    const step = () => {
      if (!seen) return
      const y = window.scrollY
      push = Math.min(1, push * 0.9 + Math.abs(y - last) * 0.006)
      last = y
      mouse.speed *= 0.92
      const box = h.getBoundingClientRect()
      const size = parseFloat(getComputedStyle(h).fontSize)
      const reach = size * 1.15
      for (const l of letters) {
        const cx = box.left + l.el.offsetLeft + l.el.offsetWidth / 2
        const cy = box.top + l.el.offsetTop + l.el.offsetHeight / 2
        const ax = cx - mouse.x
        const ay = cy - mouse.y
        const d = Math.hypot(ax, ay) || 1
        const near = Math.max(0, 1 - d / reach) ** 2 * (0.55 + Math.min(0.75, mouse.speed / 60))
        const tx = l.dx * push * size * 0.3 + (ax / d) * near * size * 0.75
        const ty = l.dy * push * size * 0.4 + (ay / d) * near * size * 0.75
        const tr = l.spin * (push * 24 + near * 38)
        // A light spring, so letters overshoot slightly on the way back.
        l.vx = (l.vx + (tx - l.x) * 0.11) * 0.76
        l.vy = (l.vy + (ty - l.y) * 0.11) * 0.76
        l.vr = (l.vr + (tr - l.r) * 0.11) * 0.76
        l.x += l.vx
        l.y += l.vy
        l.r += l.vr
        l.el.style.transform = `translate(${l.x.toFixed(2)}px, ${l.y.toFixed(2)}px) rotate(${l.r.toFixed(2)}deg)`
      }
    }

    const move = (e: PointerEvent) => {
      if (mouse.x > -999) mouse.speed = Math.max(mouse.speed, Math.hypot(e.clientX - mouse.x, e.clientY - mouse.y))
      mouse.x = e.clientX
      mouse.y = e.clientY
    }
    const leave = () => (mouse.x = mouse.y = -9999)
    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (s) => {
        seen = s.isActive
        last = window.scrollY
      },
    })
    section.addEventListener('pointermove', move)
    section.addEventListener('pointerleave', leave)
    section.addEventListener('pointercancel', leave)
    gsap.ticker.add(step)
    return () => {
      st.kill()
      gsap.ticker.remove(step)
      section.removeEventListener('pointermove', move)
      section.removeEventListener('pointerleave', leave)
      section.removeEventListener('pointercancel', leave)
    }
  }, [])

  return (
    <h2 ref={ref} aria-label={text}>
      {text.split(' ').map((word, i) => (
        <span key={i} aria-hidden="true">
          <span className="word">
            {word.split('').map((c, k) => (
              <span className="ch" key={k}>
                {c}
              </span>
            ))}
          </span>{' '}
        </span>
      ))}
    </h2>
  )
}
