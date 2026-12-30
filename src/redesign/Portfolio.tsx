import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import '@fontsource-variable/archivo/wdth.css'
import './redesign.css'
import { Hero } from './Hero'
import { Rows } from './Rows'
import { allSkills, coreSkills, email, experience, links, projects, services } from './content'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

const nav = [
  ...(projects.length ? [{ id: 'projects', label: 'Projects' }] : []),
  { id: 'experience', label: 'Experience' },
  { id: 'services', label: 'Services' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
]

export function Portfolio() {
  const root = useRef<HTMLDivElement>(null)
  const [navTone, setNavTone] = useState('light')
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
          onToggle: (self) => self.isActive && setNavTone(s.dataset.nav!),
        })
      })
    })
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Headlines open from condensed to wide as they arrive.
      gsap.utils.toArray<HTMLElement>('.stretch').forEach((h) => {
        gsap.fromTo(
          h,
          { '--w': 62 },
          { '--w': 100, ease: 'none', scrollTrigger: { trigger: h, start: 'top bottom', end: 'top 35%', scrub: true } },
        )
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

  // The page gets taller when the full skill list opens.
  useEffect(() => ScrollTrigger.refresh(), [allOpen])

  return (
    <div className="rd" ref={root}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <nav className="nav" data-tone={navTone} aria-label="Main">
        <a href="#top" className="nav-home">
          Abhay Ma
        </a>
        <div>
          {nav.map((n) => (
            <a key={n.id} href={`#${n.id}`}>
              {n.label}
            </a>
          ))}
        </div>
      </nav>

      <main id="main">
        <Hero />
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

        <section className="contact" id="contact" data-nav="light">
          <h2 className="stretch">Let's build something.</h2>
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
            <p className="copy">© {new Date().getFullYear()} Abhay Ma</p>
          </div>
        </section>
      </main>
    </div>
  )
}
