import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'

const NAME = 'ABHAY MA'
const SLICES = 11
// The part of the photo (left edge, width) that holds the person. The rest is black.
const REGION = { left: 0.2, width: 0.62 }

export function Hero() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const el = root.current!
    const q = gsap.utils.selector(el)
    const name = q('.hero-name')[0] as HTMLElement
    const stage = q('.hero-stage')[0] as HTMLElement
    const slices = q('.hero-slice')
    const photo = q('.hero-photo')
    const letters = q('.hero-letter > span')
    const isPhone = () => window.innerWidth < 768
    const wide = () => (isPhone() ? 80 : 125)

    // Size the name so it fills the page width exactly at its widest setting.
    const fit = () => {
      const current = name.style.getPropertyValue('--w')
      name.style.setProperty('--w', String(wide()))
      name.style.fontSize = '100px'
      const size = (name.parentElement!.clientWidth / name.scrollWidth) * 100
      name.style.fontSize = `${size * 0.995}px`
      name.style.setProperty('--w', current || String(wide()))
    }

    const mm = gsap.matchMedia(root)
    let alive = true

    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set(slices, { autoAlpha: 0 })
      fit()
      window.addEventListener('resize', fit)
      return () => window.removeEventListener('resize', fit)
    })

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const mid = (SLICES - 1) / 2
      let intro: gsap.core.Timeline | undefined

      gsap.set(photo, { autoAlpha: 0 })
      gsap.set(letters, { yPercent: 115 })
      gsap.set(q('.hero-lead'), { autoAlpha: 0 })
      gsap.set(slices, { autoAlpha: 0 })
      gsap.set(q('.line > span'), { yPercent: 110 })
      gsap.set(q('.hero-more'), { opacity: 0 })

      const play = () => {
        if (!alive) return
        fit()
        name.style.setProperty('--w', '62')
        const spread = window.innerWidth * (isPhone() ? 0.17 : 0.06)
        intro = gsap
          .timeline({ defaults: { ease: 'expo.inOut' } })
          .set(slices, {
            autoAlpha: 1,
            x: (i) => (i - mid) * spread,
            y: (i) => Math.pow(Math.abs(i - mid), 1.7) * -9,
            z: (i) => Math.pow(Math.abs(i - mid), 1.6) * -22,
            rotationY: (i) => (i - mid) * -11,
            scaleY: 0,
          })
          .to(slices, { scaleY: 1, duration: 0.55, ease: 'expo.out', stagger: { each: 0.025, from: 'center' } })
          .to(slices, { x: 0, y: 0, z: 0, rotationY: 0, duration: 0.95 }, 0.45)
          .set(photo, { autoAlpha: 1 })
          .set(slices, { autoAlpha: 0 })
          .to(letters, { yPercent: 0, duration: 0.8, ease: 'expo.out', stagger: 0.03 }, 0.75)
          .to(name, { '--w': wide(), duration: 1 }, 0.75)
          .to(q('.hero-lead'), { autoAlpha: 1, duration: 0.4, ease: 'none' }, 1.35)
        if (window.scrollY > 10) intro.progress(1)
      }

      const scroll = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
          // A visitor who scrolls early should not wait for the intro.
          onUpdate: (self) => {
            if (self.progress > 0.01 && intro && intro.progress() < 1) intro.progress(1)
          },
        },
      })
      scroll
        .fromTo(name, { '--w': wide }, { '--w': 62, duration: 0.3, ease: 'power1.in', immediateRender: false }, 0)
        .to(q('.hero-lead'), { opacity: 0, duration: 0.1 }, 0)
        .fromTo(
          stage,
          { scale: () => (isPhone() ? 0.66 : 0.74), xPercent: 0, yPercent: 0 },
          {
            scale: () => (isPhone() ? 0.95 : 1.12),
            xPercent: () => (isPhone() ? 0 : 17),
            yPercent: () => (isPhone() ? -17 : 5),
            duration: 0.55,
            ease: 'power2.inOut',
          },
          0,
        )
        .to(q('.hero-letter'), { yPercent: 130, duration: 0.18, stagger: 0.012, ease: 'power2.in' }, 0.12)
        .to(q('.line > span'), { yPercent: 0, duration: 0.16, stagger: 0.035, ease: 'power3.out' }, 0.46)
        .to(q('.hero-more'), { opacity: 1, duration: 0.1 }, 0.68)
        .to({}, { duration: 0.14 })

      document.fonts.load('800 100px "Archivo Variable"', NAME).then(play, play)

      let width = window.innerWidth
      const onResize = () => {
        // Phone address bars change the height only. Ignore those.
        if (window.innerWidth === width) return
        width = window.innerWidth
        fit()
        if (window.scrollY < 10) name.style.setProperty('--w', String(wide()))
      }
      window.addEventListener('resize', onResize)
      return () => window.removeEventListener('resize', onResize)
    })

    return () => {
      alive = false
      mm.revert()
    }
  }, [])

  return (
    <section className="hero" id="top" data-nav="light" ref={root}>
      <div className="hero-pin">
        <div className="hero-stage">
          <img className="hero-photo" src="/hero-image.jpg" alt="Abhay Ma" width={1536} height={1024} />
          <div className="hero-slices" aria-hidden="true">
            {Array.from({ length: SLICES }, (_, i) => {
              const w = REGION.width / SLICES
              const x = REGION.left + i * w
              return (
                <div
                  key={i}
                  className="hero-slice"
                  style={{ left: `${x * 100}%`, width: `${w * 100 + 0.05}%`, backgroundSize: `${100 / w}% 100%`, backgroundPosition: `${(x / (1 - w)) * 100}% 0` }}
                />
              )
            })}
          </div>
        </div>

        <p className="hero-lead">
          Full-stack software engineer specializing in modern web applications, performant architecture, and interactive
          digital experiences.
        </p>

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

        <div className="hero-name-box">
          <h1 className="hero-name" aria-label="Abhay Ma">
            {NAME.split('').map((c, i) => (
              <span className="hero-letter" key={i} aria-hidden="true">
                <span>{c === ' ' ? '\u00a0' : c}</span>
              </span>
            ))}
          </h1>
        </div>
      </div>
    </section>
  )
}
