import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import type { Row } from './content'

/** Large rows that widen on hover, with a tile that trails the cursor. Used for experience and projects. */
export function Rows({ id, heading, rows }: { id: string; heading: string; rows: Row[] }) {
  const [active, setActive] = useState<number | null>(null)
  const [shown, setShown] = useState(0)
  const list = useRef<HTMLUListElement>(null)
  const tile = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = list.current!
    const t = tile.current!
    if (!window.matchMedia('(hover: hover) and (min-width: 1024px)').matches) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const time = still ? 0 : 0.65
    const x = gsap.quickTo(t, 'x', { duration: time, ease: 'power3' })
    const y = gsap.quickTo(t, 'y', { duration: time, ease: 'power3' })
    const skew = gsap.quickTo(t, 'skewX', { duration: 0.5, ease: 'power3' })
    let last = 0
    let settle = 0
    const move = (e: PointerEvent) => {
      // The tile travels only in the empty right-hand part of the row, so it never covers the text.
      const from = window.innerWidth * 0.68
      const to = window.innerWidth - t.offsetWidth - 24
      const left = from + (Math.max(to, from) - from) * (e.clientX / window.innerWidth)
      const top = gsap.utils.clamp(70, window.innerHeight - t.offsetHeight - 20, e.clientY - t.offsetHeight / 2)
      // On entering the list the tile starts in place. After that it trails the cursor.
      if (e.type === 'pointerenter') {
        x(left, left)
        y(top, top)
        last = e.clientX
        return
      }
      x(left)
      y(top)
      if (!still) {
        skew(gsap.utils.clamp(-14, 14, (e.clientX - last) * -0.5))
        window.clearTimeout(settle)
        settle = window.setTimeout(() => skew(0), 60)
      }
      last = e.clientX
    }
    el.addEventListener('pointerenter', move)
    el.addEventListener('pointermove', move)
    return () => {
      el.removeEventListener('pointerenter', move)
      el.removeEventListener('pointermove', move)
      window.clearTimeout(settle)
    }
  }, [])

  const current = rows[shown]

  return (
    <section className="rows" id={id} data-nav="dark">
      <h2 className="heading">{heading}</h2>
      <ul ref={list} className={active === null ? '' : 'has-active'} onPointerLeave={() => setActive(null)}>
        {rows.map((r, i) => {
          const body = (
            <>
              <h3>{r.title}</h3>
              <div className="row-meta">
                <div>
                  <span className="row-role">{r.subtitle}</span>
                  <span className="row-period">{r.period}</span>
                </div>
                <p>{r.description}</p>
              </div>
              <p className="row-skills">{r.skills.join(', ')}</p>
            </>
          )
          return (
            <li
              key={r.title}
              className={active === i ? 'is-active' : ''}
              onPointerEnter={() => {
                setActive(i)
                setShown(i)
              }}
            >
              {r.href ? (
                <a href={r.href} target="_blank" rel="noopener noreferrer">
                  {body}
                </a>
              ) : (
                body
              )}
            </li>
          )
        })}
      </ul>
      <div ref={tile} className={`tile ${active === null ? '' : 'is-on'}`} aria-hidden="true">
        {current.image ? (
          <img src={current.image} alt="" />
        ) : (
          <ul>
            {current.skills.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
