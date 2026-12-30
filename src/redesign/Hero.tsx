import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CARD_RATIO, makeStrip, type Geometry } from './cards'
import { MARK, markPath } from './mark'

const NAME = 'ABHAY M.A'
const LEAD =
  'Full-stack software engineer specializing in modern web applications, performant architecture, and interactive digital experiences.'

// Centre of the face in the photo, as a share of its width and height.
const FACE = { x: 0.505, y: 0.295 }

const mix = (a: number, b: number, t: number) => a + (b - a) * t

type Props = { onReady: () => void; nav: { id: string; label: string }[] }

export function Hero({ onReady, nav }: Props) {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const el = root.current!
    const q = gsap.utils.selector(el)
    const pin = q('.hero-pin')[0] as HTMLElement
    const name = q('.hero-name')[0] as HTMLElement
    const mark = q('.hero-mark')[0] as unknown as SVGSVGElement
    const path = q('.hero-mark path')[0] as unknown as SVGPathElement
    const line = q('.hero-line')[0] as HTMLElement
    const card = q('.hero-window')[0] as HTMLElement
    const photo = q('.hero-window img')[0] as HTMLImageElement
    const canvas = q('canvas')[0] as HTMLCanvasElement
    const letters = q('.hero-letter > span')
    const info = q('.hero-bar > *')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let g: Geometry
    let alive = true
    let strip: ReturnType<typeof makeStrip> | undefined
    let intro: gsap.core.Timeline | undefined
    const zoom = { p: 0 }
    const st = { open: 0, drop: 0, mark: 0, lift: 0 }

    const measure = () => {
      const W = pin.clientWidth
      const H = pin.clientHeight
      const cw = Math.round(Math.max(112, Math.min(W * 0.085, H * 0.19)))
      const ch = Math.round(cw * CARD_RATIO)
      g = { W, H, cw, ch, cardTop: H - ch - Math.max(16, W * 0.022) }
      name.style.fontSize = '100px'
      name.style.fontSize = `${(name.parentElement!.clientWidth / name.scrollWidth) * 99.5}px`
      el.style.setProperty('--card', `${cw}px`)
      el.style.setProperty('--card-h', `${ch}px`)
      strip?.resize(g)
    }

    // The portrait: a small card at p = 0, the full screen at p = 1.
    // Its size follows the screen height and the face is placed directly, so the head can never be cut off.
    const placePhoto = () => {
      const p = zoom.p
      const phone = g.W < 768
      const left = mix((g.W - g.cw) / 2, 0, p)
      const top = mix(g.cardTop, 0, p)
      const w = mix(g.cw, g.W, p)
      const h = mix(g.ch, g.H, p)
      card.style.transform = `translate(${left}px, ${top}px)`
      card.style.width = `${w}px`
      card.style.height = `${h}px`
      // Green while it is a card, black once it fills the screen.
      card.style.backgroundColor = gsap.utils.interpolate('#78de5b', '#000000', gsap.utils.clamp(0, 1, (p - 0.45) / 0.45))
      const ph = mix(g.ch * 1.14, g.H * (phone ? 0.99 : 1.16), p)
      const faceX = mix(0.5, phone ? 0.5 : 0.71, p) * w
      const faceY = mix(0.325, phone ? 0.31 : 0.43, p) * h
      photo.style.height = `${ph}px`
      photo.style.transform = `translate(${faceX - ph * 1.5 * FACE.x}px, ${faceY - ph * FACE.y}px)`
    }

    const placeMark = () => {
      const w = g.cw * 0.86
      const h = (w * MARK.height) / MARK.width
      const centre = g.H / 2
      const above = centre + g.ch * 0.12 - g.ch / 2 - h / 2 - 8
      const end = g.cardTop - h / 2 - 8
      const v = Math.min(1, st.drop * 1.55)
      const fall = v < 0.5 ? 8 * v ** 4 : 1 - (-2 * v + 2) ** 4 / 2
      const y = mix(mix(centre, above, st.lift), end, fall)
      mark.style.width = `${w}px`
      mark.style.transform = `translate(${(g.W - w) / 2}px, ${y - h / 2}px)`
      line.style.width = `${w}px`
      path.setAttribute('d', markPath(st.mark))
    }

    const paint = () => {
      placeMark()
      strip?.draw(st)
    }

    const finish = () => {
      canvas.style.display = 'none'
      onReady()
    }

    if (still) {
      st.mark = st.lift = st.drop = 1
      measure()
      placeMark()
      line.style.display = 'none'
      finish()
      const again = () => measure()
      document.fonts.ready.then(() => alive && again())
      window.addEventListener('resize', again)
      return () => {
        alive = false
        window.removeEventListener('resize', again)
      }
    }

    const ctx = gsap.context(() => {
      measure()
      placePhoto()
      gsap.set(card, { autoAlpha: 0 })
      gsap.set(mark, { visibility: 'hidden' })
      gsap.set(letters, { yPercent: 112 })
      gsap.set(info, { y: 20, opacity: 0 })
      gsap.set(q('.line > span'), { yPercent: 110 })
      gsap.set(q('.hero-more, .hero-statement'), { opacity: 0 })

      // The line fills while the font and photo load.
      gsap.fromTo(line, { scaleX: 0 }, { scaleX: 0.72, duration: 0.7, ease: 'power3.out' })

      const play = () => {
        if (!alive) return
        ctx.add(() => {
          strip = makeStrip(canvas, photo)
          measure()
          placePhoto()
          ScrollTrigger.refresh()
          intro = gsap
            .timeline({ onUpdate: paint, onComplete: finish })
            .to(line, { scaleX: 1, duration: 0.3, ease: 'power2.inOut', overwrite: true })
            .set(line, { autoAlpha: 0 })
            .set(mark, { visibility: 'visible' })
            .to(st, { mark: 0.16, duration: 0.3, ease: 'power2.out' })
            .to(st, { mark: 1, duration: 0.45, ease: 'expo.inOut' }, '>0.1')
            .to(st, { lift: 1, duration: 0.45, ease: 'power3.inOut' }, '>0.25')
            .fromTo(st, { open: 0 }, { open: 1, duration: 0.9, ease: 'power3.out' }, '<0.33')
            .to(st, { drop: 1, duration: 1.15, ease: 'none' }, '>-0.05')
            .to(letters, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.05 }, '<0.45')
            .set(card, { autoAlpha: 1 }, '>-0.3')
            .to(info, { y: 0, opacity: 1, duration: 0.6, ease: 'expo.out', stagger: 0.06 }, '<-0.25')
            .call(onReady, undefined, '<')
          if (window.scrollY > 10) intro.progress(1)
          else paint()
        })
      }

      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
            // Scrolling skips the opening.
            onUpdate: (self) => {
              if (self.progress > 0.004 && intro && intro.progress() < 1) intro.progress(1)
            },
          },
        })
        .to(q('.hero-bar'), { autoAlpha: 0, duration: 0.08 }, 0)
        // Explicit start value: on a reload halfway down, the logo is still hidden when this is first read.
        .fromTo(mark, { opacity: 1 }, { opacity: 0, duration: 0.08, immediateRender: false }, 0)
        .to(q('.hero-letter'), { yPercent: -112, duration: 0.2, stagger: 0.012, ease: 'power2.in' }, 0.02)
        .to(zoom, { p: 1, duration: 0.5, ease: 'power2.inOut', onUpdate: placePhoto }, 0)
        .to(q('.hero-statement'), { opacity: 1, duration: 0.08 }, 0.4)
        .to(q('.line > span'), { yPercent: 0, duration: 0.16, stagger: 0.035, ease: 'power3.out' }, 0.46)
        .to(q('.hero-more'), { opacity: 1, duration: 0.1 }, 0.68)
        .to({}, { duration: 0.16 })

      Promise.all([document.fonts.load('800 100px "Archivo Variable"', NAME), photo.decode()]).then(play, play)
    }, root)

    let width = window.innerWidth
    const onResize = () => {
      // Phone address bars change the height only. Ignore those.
      if (window.innerWidth === width && window.innerWidth < 768) return
      width = window.innerWidth
      measure()
      placePhoto()
      paint()
    }
    window.addEventListener('resize', onResize)

    return () => {
      alive = false
      window.removeEventListener('resize', onResize)
      ctx.revert()
    }
  }, [onReady])

  return (
    <section className="hero" id="top" data-nav="light" ref={root}>
      <div className="hero-pin">
        <div className="hero-window">
          <img src="/portrait.webp" alt="Abhay M.A." width={1536} height={1024} />
        </div>

        <div className="hero-head">
          <div className="hero-name-box">
            <h1 className="hero-name" aria-label="Abhay M.A.">
              {NAME.split('').map((c, i) => (
                <span className={`hero-letter ${c === ' ' ? 'is-space' : ''}`} key={i} aria-hidden="true">
                  <span>{c === ' ' ? '\u00a0' : c}</span>
                </span>
              ))}
            </h1>
          </div>
          <div className="hero-bar">
            <div className="hero-info">
              <span className="hero-label">Info:</span>
              <p>{LEAD}</p>
            </div>
            <nav className="hero-nav" aria-label="Sections">
              <span className="hero-label">Nav:</span>
              {nav.map((n) => (
                <a key={n.id} href={`#${n.id}`}>
                  {n.label}
                </a>
              ))}
            </nav>
            <p className="hero-year">©{new Date().getFullYear()}</p>
          </div>
        </div>

        <canvas className="hero-strip" aria-hidden="true" />
        <span className="hero-line" aria-hidden="true" />
        <svg className="hero-mark" viewBox={`0 0 ${MARK.width} ${MARK.height}`} aria-hidden="true">
          <path fill="currentColor" fillRule="evenodd" />
        </svg>

        <div className="hero-statement">
          <h2>
            {['Python full-stack', 'developer with a', 'background in', 'UI/UX design'].map((t) => (
              <span className="line" key={t}>
                <span>{t} </span>
              </span>
            ))}
          </h2>
          <p className="hero-more">
            I enjoy working across the entire product development process, from understanding an idea to building the
            frontend, backend and database behind it. My focus is products that are not only functional, but also simple
            and intuitive to use.
          </p>
        </div>
      </div>
    </section>
  )
}
