import { useEffect } from 'react'
import '@fontsource-variable/archivo/wdth.css'
import '@/redesign/redesign.css'
import { MARK, markPath } from '@/redesign/mark'
import { email, products } from '@/redesign/content'

export default function Store() {
  useEffect(() => {
    const before = document.title
    document.title = 'Store | Abhay M.A.'
    window.scrollTo(0, 0)
    return () => {
      document.title = before
    }
  }, [])

  return (
    <div className="rd store">
      <header>
        <a href="/" aria-label="Abhay M.A., home">
          <svg viewBox={`0 0 ${MARK.width} ${MARK.height}`} aria-hidden="true">
            <path d={markPath(1)} fill="currentColor" fillRule="evenodd" />
          </svg>
        </a>
        <a href="/">Back to portfolio</a>
      </header>

      <main>
        <h1>Store</h1>
        {products.length === 0 ? (
          <div className="store-soon">
            <p>Digital products are on the way. I'm building them now.</p>
            <a className="email" href={`mailto:${email}?subject=Store updates`}>
              Email me to hear when they launch
            </a>
          </div>
        ) : (
          <ul className="store-grid">
            {products.map((p) => (
              <li key={p.title}>
                {p.image && <img src={p.image} alt="" loading="lazy" />}
                <h2>{p.title}</h2>
                <p>{p.description}</p>
                <div className="store-buy">
                  <span>{p.price}</span>
                  {p.href ? (
                    <a href={p.href} target="_blank" rel="noopener noreferrer">
                      Buy
                    </a>
                  ) : (
                    <span>Coming soon</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}
