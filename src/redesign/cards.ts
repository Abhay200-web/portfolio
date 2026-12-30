// The strip of cards in the opening. Drawn on a canvas, column by column, so each card can really bend.

const GREEN = '#78de5b'
const PAPER = '#e4e7ea'

type Card = { text: string; bg: string; fg: string } | { crop: [number, number, number]; bg: string }

// Left to right. The portrait sits in the middle. Crops are x, y, width in the 1536 x 1024 photo.
const CARDS: Card[] = [
  { text: 'SQL', bg: PAPER, fg: '#000' },
  { crop: [880, 640, 250], bg: '#000' },
  { text: 'React', bg: GREEN, fg: '#000' },
  { crop: [680, 235, 210], bg: PAPER },
  { text: 'Python', bg: PAPER, fg: '#000' },
  { crop: [417, 10, 718], bg: GREEN },
  { text: 'Django', bg: '#242829', fg: '#fff' },
  { crop: [600, 470, 330], bg: PAPER },
  { text: 'FastAPI', bg: GREEN, fg: '#000' },
  { text: 'Three.js', bg: PAPER, fg: '#000' },
  { text: 'UI/UX', bg: '#242829', fg: '#fff' },
]
const MID = 5
export const CARD_RATIO = 1.25

export type StripState = { open: number; drop: number }
export type Geometry = { W: number; H: number; cw: number; ch: number; cardTop: number }

export function makeStrip(canvas: HTMLCanvasElement, photo: HTMLImageElement) {
  const ctx = canvas.getContext('2d')!
  let g: Geometry
  let dpr = 1
  let textures: HTMLCanvasElement[] = []

  const texture = (card: Card) => {
    const c = document.createElement('canvas')
    const w = (c.width = Math.round(g.cw * dpr))
    const h = (c.height = Math.round(g.ch * dpr))
    const t = c.getContext('2d')!
    t.fillStyle = card.bg
    t.fillRect(0, 0, w, h)
    if ('crop' in card) {
      const [x, y, cw] = card.crop
      const s = photo.naturalWidth / 1536
      t.drawImage(photo, x * s, y * s, cw * s, cw * CARD_RATIO * s, 0, 0, w, h)
    } else {
      // Words run up the card, as large as they fit.
      t.translate(w / 2, h / 2)
      t.rotate(-Math.PI / 2)
      t.fillStyle = card.fg
      t.textAlign = 'center'
      t.textBaseline = 'middle'
      t.font = '800 100px "Archivo Variable"'
      const size = Math.min((h * 0.86 * 100) / t.measureText(card.text).width, w * 0.8)
      t.font = `800 ${size}px "Archivo Variable"`
      t.fillText(card.text, 0, size * 0.04)
    }
    return c
  }

  return {
    resize(next: Geometry) {
      g = next
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(g.W * dpr)
      canvas.height = Math.round(g.H * dpr)
      textures = CARDS.map(texture)
    },

    draw({ open, drop }: StripState) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, g.W, g.H)
      if (open <= 0) return
      const pitch = g.cw * 1.5
      const reach = pitch * MID + g.cw / 2
      // The strip starts wrapped round a cylinder and flattens out.
      const bend = Math.pow(1 - open, 1.25) * 2.1 + 0.0001
      const radius = reach / bend
      const rowY = g.H / 2 + g.ch * 0.12
      const endY = g.cardTop + g.ch / 2
      const ease = (t: number) => {
        const v = Math.min(1, Math.max(0, t))
        return v < 0.5 ? 8 * v ** 4 : 1 - (-2 * v + 2) ** 4 / 2
      }
      // The centre leads, the outer cards follow.
      // Squaring near zero rounds off the middle, so the portrait never folds.
      const fall = (s: number) => ease(drop * 1.55 - (s * s) / (Math.abs(s) + g.cw) / reach * 0.62)

      const order = CARDS.map((_, i) => i).sort((a, b) => Math.abs(b - MID) - Math.abs(a - MID))
      for (const i of order) {
        const tex = textures[i]
        const home = (i - MID) * pitch
        const gather = 1 - fall(home)
        const point = (u: number) => {
          const s = home * gather + u
          const a = s / radius
          const scale = 1 / (1 + (radius * (1 - Math.cos(a))) / (g.W * 0.9))
          return { a, x: g.W / 2 + radius * Math.sin(a) * scale, scale, y: rowY + (endY - rowY) * fall(home + u * (i === MID ? 0.35 : 0.9)) }
        }
        const n = Math.max(8, Math.round(g.cw / 2))
        let p = point(-g.cw / 2)
        for (let k = 0; k < n; k++) {
          const q = point(-g.cw / 2 + (g.cw * (k + 1)) / n)
          const width = q.x - p.x
          // Columns past the edge of the cylinder face away.
          if (width > 0 && Math.abs(q.a) < 1.55 && q.x > 0 && p.x < g.W) {
            const h = g.ch * ((p.scale + q.scale) / 2)
            ctx.drawImage(tex, (tex.width * k) / n, 0, tex.width / n, tex.height, p.x, (p.y + q.y) / 2 - h / 2, width + 0.6, h)
          }
          p = q
        }
      }
    },
  }
}
