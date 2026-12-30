import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import '@fontsource-variable/archivo/wdth.css'
import './redesign.css'
import { Hero } from './Hero'
import { MARK, markPath } from './mark'
import { Rows } from './Rows'
import { Scatter } from './Scatter'
import { allSkills, coreSkills, email, experience, links, projects, services } from './content'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

const nav = [
  ...(projects.length ? [{ href: '#projects', label: 'Projects' }] : []),
  { href: '#experience', label: 'Experience' },
  { href: '#services', label: 'Services' },
  { href: '#skills', label: 'Skills' },
  { href: '/store', label: 'Store' },
  { href: '/cv', label: 'CV' },
  { href: '#contact', label: 'Contact' },
]

export function Portfolio() {
  const root = useRef<HTMLDivElement>(null)
  const [navTone, setNavTone] = useState('light')
  const [navBg, setNavBg] = useState('transparent')
  const [navHidden, setNavHidden] = useState(true)
  const [ready, setReady] = useState(false)
  const onReady = useCallback(() => setReady(true), [])
  const [allOpen, setAllOpen] = useState(false)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ lerp: 0.11, anchors: true })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, [])

  useLayoutEffect(() => {
    const mm = gsap.matchMedia(root)
    mm.add('all', () => {
      gsap.utils.toArray<HTMLElement>('[data-nav]').forEach((s) => {
        ScrollTrigger.create({
          trigger: s,
          start: 'top 32px',
          end: 'bottom 32px',
          onToggle: (self) => {
            if (!self.isActive) return
            setNavTone(s.dataset.nav!)
            // Solid over text sections, clear over the opening.
            setNavBg(s.id === 'top' ? 'transparent' : getComputedStyle(s).backgroundColor)
          },
        })
      })
    })
    // Section positions move once the font arrives, so measure again.
    let alive = true
    document.fonts.ready.then(() => alive && ScrollTrigger.refresh())
    return () => {
      alive = false
      mm.revert()
    }
  }, [])

  // The opening screen has its own menu under the name. Past it, hide this one on the way down and show it on the way up.
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (y < window.innerHeight * 0.6) setNavHidden(true)
      else if (Math.abs(y - last) < 8) return
      else setNavHidden(y > last)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // The page gets taller when the full skill list opens.
  useEffect(() => ScrollTrigger.refresh(), [allOpen])

  return (
    <div className="rd" ref={root}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <nav
        className={`nav ${ready ? '' : 'is-waiting'} ${navHidden ? 'is-hidden' : ''}`}
        data-tone={navTone}
        style={{ backgroundColor: navBg }}
        aria-label="Main"
      >
        <a href="#top" className="nav-home" aria-label="Abhay M.A., back to top">
          <svg viewBox={`0 0 ${MARK.width} ${MARK.height}`} aria-hidden="true">
            <path d={markPath(1)} fill="currentColor" fillRule="evenodd" />
          </svg>
        </a>
        <div>
          {nav.map((n) => (
            <a key={n.href} href={n.href}>
              {n.label}
            </a>
          ))}
        </div>
      </nav>

      <main id="main">
        <Hero onReady={onReady} nav={nav} />
        {projects.length > 0 && <Rows id="projects" heading="Projects" rows={projects} />}
        <Rows id="experience" heading="Experience" rows={experience} />

        <section className="services" id="services" data-nav="dark">
          <h2 className="heading">What I do</h2>
          <dl>
            {services.map((s) => (
              <div key={s.title}>
                <dt>{s.title}</dt>
                <dd>{s.description}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="skills" id="skills" data-nav="light">
          <h2 className="heading">Skills</h2>
          <ul className="core">
            {coreSkills.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <button type="button" aria-expanded={allOpen} aria-controls="all-skills" onClick={() => setAllOpen((v) => !v)}>
            {allOpen ? 'Show main skills only' : 'Show all skills and tools'}
          </button>
          <div id="all-skills" className="all" hidden={!allOpen}>
            {allSkills.map((g) => (
              <div key={g.group}>
                <h3>{g.group}</h3>
                <p>{g.items.join(', ')}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="contact" id="contact" data-nav="dark">
          <Scatter text="Let's build something." />
          <div className="contact-foot">
            <div>
              <p>Have a project, idea or opportunity? Let's talk.</p>
              <a className="email" href={`mailto:${email}`}>
                {email}
              </a>
            </div>
            <ul>
              {links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="copy">© {new Date().getFullYear()} Abhay M.A.</p>
          </div>
        </section>
      </main>
    </div>
  )
}
