import { useEffect, useRef, useState } from 'react'
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist'
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import '@fontsource-variable/archivo/wdth.css'
import '@/redesign/redesign.css'
import { MARK, markPath } from '@/redesign/mark'

GlobalWorkerOptions.workerSrc = worker

// To update the CV, replace this file in the public folder.
const FILE = '/Abhay-MA-CV.pdf'

export default function CV() {
  const pages = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const before = document.title
    document.title = 'CV | Abhay M.A.'
    window.scrollTo(0, 0)

    // Phone browsers can't show a PDF inside a page, so each page is drawn as a picture.
    let alive = true
    const task = getDocument(FILE)
    const draw = async () => {
      const pdf = await task.promise
      const sheets: HTMLCanvasElement[] = []
      for (let n = 1; n <= pdf.numPages; n++) {
        const page = await pdf.getPage(n)
        const viewport = page.getViewport({ scale: 2.5 })
        const canvas = document.createElement('canvas')
        canvas.width = viewport.width
        canvas.height = viewport.height
        canvas.setAttribute('role', 'img')
        canvas.setAttribute('aria-label', `CV of Abhay M.A., page ${n} of ${pdf.numPages}`)
        await page.render({ canvasContext: canvas.getContext('2d')!, viewport }).promise
        sheets.push(canvas)
      }
      if (alive) pages.current!.replaceChildren(...sheets)
    }
    draw().catch(() => alive && setFailed(true))

    return () => {
      alive = false
      task.destroy()
      document.title = before
    }
  }, [])

  return (
    <div className="rd store cv">
      <header>
        <a href="/" aria-label="Abhay M.A., home">
          <svg viewBox={`0 0 ${MARK.width} ${MARK.height}`} aria-hidden="true">
            <path d={markPath(1)} fill="currentColor" fillRule="evenodd" />
          </svg>
        </a>
        <a href="/">Back to portfolio</a>
      </header>

      <main>
        <h1>CV</h1>
        <div className="cv-actions">
          <a href={FILE} download="Abhay-MA-CV.pdf">
            Download CV
          </a>
          <a href={FILE} target="_blank" rel="noopener noreferrer">
            Open PDF
          </a>
        </div>
        {failed && <p>The preview couldn't load. Use the buttons above to get the PDF.</p>}
        <div className="cv-pages" ref={pages} />
      </main>
    </div>
  )
}
