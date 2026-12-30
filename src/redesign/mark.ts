// The AA monogram. One letter is drawn in a 44 x 26 box, the second repeats it 47 units along.
const OUTER = [[0, 26], [0, 9], [11, 0], [33, 0], [44, 9], [44, 26], [31, 26], [31, 19], [13, 19], [13, 26]]
const HOLE = [[13, 9], [13, 12], [31, 12], [31, 9]]
const STEP = 47
export const MARK = { width: 91, height: 26 }

// Straight edges are split into short pieces so they can ripple while the mark opens.
const split = (points: number[][]) =>
  points.flatMap((a, i) => {
    const b = points[(i + 1) % points.length]
    return Array.from({ length: 6 }, (_, k) => [a[0] + ((b[0] - a[0]) * k) / 6, a[1] + ((b[1] - a[1]) * k) / 6])
  })
const SHAPES = [0, STEP].flatMap((dx) => [OUTER, HOLE].map((s) => split(s).map(([x, y]) => [x + dx, y])))

/** SVG path of the mark. open = 0 is a thin line, open = 1 is the finished mark. */
export function markPath(open: number) {
  const mid = MARK.height / 2
  const ripple = Math.sin(Math.min(1, open) * Math.PI)
  return SHAPES.map(
    (s) =>
      'M' +
      s
        .map(([x, y]) => {
          const k = Math.max(0.045, open + ripple * 0.2 * Math.sin(x * 0.17 + open * 5))
          return `${x.toFixed(2)} ${(mid + (y - mid) * k).toFixed(2)}`
        })
        .join('L') +
      'Z',
  ).join('')
}
