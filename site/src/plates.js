// ArcForgeLab — small axonometric studies. Coordinates are in drawing units,
// with Z pointing up. Each instrument is assembled back to front.
const n = (v) => +v.toFixed(2)
const repeat = (count, fn) => {
  for (let i = 0; i < count; ++i) fn(i)
}
const angle = (i, total) => (2 * Math.PI * i) / total
const point = ([x, y, z]) => [n(0.925 * x - 0.815 * y), n(0.335 * x + 0.49 * y - z)]
const oval = (x, y, z, r, s = r, front = false, a = 0, b = 2 * Math.PI) => {
  const samples = Math.max(8, Math.ceil(Math.abs(b - a) * Math.sqrt(Math.max(r, s))))
  return Array.from({ length: samples + 1 }, (_, i) => {
    const t = a + ((b - a) * i) / samples
    return [x + r * Math.cos(t), y + (front ? 0 : s * Math.sin(t)), z + (front ? s * Math.sin(t) : 0)]
  })
}

function plate(id, layer = false, { palette, background = '' } = {}) {
  const {
    white = '#f1fbff',
    ice = '#a4dcff',
    dim = '#6ab0eb',
    signal = '#ff8669',
    deep = '#0b397e',
    blue = '#1255a7',
    top = '#256abc',
  } = palette || {}
  const glass = '#3a89cd66',
    clear = 'none'
  const ex = layer ? 1 : 0
  const strokes = []
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity,
    upperX,
    lowerX
  function mark(points, fill = clear, pen = ice, width = 1, dashed = false) {
    const coords = points.map((p) => {
      const [x, y] = point(p)
      if (y < minY) upperX = x
      if (y > maxY) lowerX = x
      minX = Math.min(minX, x)
      minY = Math.min(minY, y)
      maxX = Math.max(maxX, x)
      maxY = Math.max(maxY, y)
      return x + ',' + y
    })
    strokes.push(['M' + coords.join(' ') + (fill === clear ? '' : 'Z'), fill, pen, width, dashed])
  }
  const line = (pts, pen = ice, w = 1, dash = false) => mark(pts, clear, pen, w, dash)
  const ring = (x, y, z, r, pen = ice, w = 1, fill = clear) => mark(oval(x, y, z, r), fill, pen, w)
  const dial = (x, y, z, r, fill = deep, pen = white, w = 1.35) =>
    mark(oval(x, y, z, r, r, true), fill, pen, w)
  const track = (pts) => {
    line(pts, signal, 2)
    ;[pts[0], pts[pts.length - 1]].forEach(([x, y, z]) => ring(x, y, z, 3, signal, 1.2, deep))
  }
  function guide(x, y, z, h) {
    line(
      [
        [x, y, z],
        [x, y, z + h],
      ],
      ice,
      0.8,
      true,
    )
    ring(x, y, z, 2.4, ice, 0.95)
  }
  function lid(x, y, z, w, d, fill = clear, pen = ice, t = 1) {
    mark(
      [
        [x - w / 2, y - d / 2, z],
        [x + w / 2, y - d / 2, z],
        [x + w / 2, y + d / 2, z],
        [x - w / 2, y + d / 2, z],
      ],
      fill,
      pen,
      t,
    )
  }
  function wall(x, y, z, w, h, fill = clear, pen = ice, t = 1) {
    mark(
      [
        [x - w / 2, y, z],
        [x + w / 2, y, z],
        [x + w / 2, y, z + h],
        [x - w / 2, y, z + h],
      ],
      fill,
      pen,
      t,
    )
  }
  function box(x, y, z, w, d, h, c = blue, stroke = ice) {
    const a = x + w / 2,
      b = y + d / 2
    mark(
      [
        [a, b, z],
        [a, b - d, z],
        [a, b - d, z + h],
        [a, b, z + h],
      ],
      c === glass ? glass : deep,
      stroke,
      1.15,
    )
    if (h > 9 && d > 13 && c !== glass) {
      // Clip ruling analytically to avoid shared SVG IDs in the project index.
      const rules = []
      for (let j = 5; j < d + h - 2; j += 5) {
        const u = Math.max(1.6, j - h + 1.6),
          v = Math.min(d - 1.6, j - 1.6)
        if (u < v) rules.push('M' + point([a, b - u, z + j - u]) + ' ' + point([a, b - v, z + j - v]))
      }
      strokes.push([rules.join(' '), clear, '#77b5ecaa', 0.68, false])
    }
    wall(x, b, z, w, h, c, stroke, 1.25)
    lid(x, y, z + h, w, d, c === glass ? glass : top, white, 1.3)
  }
  function drum(x, y, z, r, h, c = blue) {
    const a = -Math.atan2(0.815, 0.925)
    mark(
      [...oval(x, y, z, r, r, false, a + Math.PI, a), ...oval(x, y, z + h, r, r, false, a, a + Math.PI)],
      c,
      ice,
      1.15,
    )
    if (r > 13 && h > 5)
      repeat(5, (i) => {
        const t = a + 0.16 + i * 0.15
        const u = x + r * Math.cos(t),
          v = y + r * Math.sin(t)
        line(
          [
            [u, v, z + 1],
            [u, v, z + h - 1],
          ],
          dim,
          0.72,
        )
      })
    ring(x, y, z + h, r, white, 1.3, top)
  }
  function deck(x, y, z, w, d) {
    box(x, y, z, w, d, 6, deep)
    lid(x, y, z + 6, w - 9, d - 9, clear, dim, 0.8)
    for (const u of [-1, 1])
      for (const v of [-1, 1]) ring(x + u * (w / 2 - 8), y + v * (d / 2 - 8), z + 6, 1.7, white, 0.8, deep)
    repeat(6, (i) =>
      line(
        [
          [x - w / 2 + 7 + i * 4, y + d / 2, z + 2],
          [x - w / 2 + 9 + i * 4, y + d / 2, z + 4.6],
        ],
        dim,
        0.85,
      ),
    )
  }
  function vents(x, y, z, count, h = 6, step = 4) {
    repeat(count, (i) =>
      line(
        [
          [x + step * i, y, z],
          [x + step * i, y, z + h],
        ],
        ice,
        0.85,
      ),
    )
  }
  function panel(x, y, z, w, h, c = blue) {
    box(x, y - 2, z, w, 4, h, c)
    wall(x, y, z + 4, w - 8, h - 8, clear, dim, 0.85)
  }
  function page(x, y, z, w, h, type = 0) {
    panel(x, y, z, w, h)
    const left = x - w / 2 + 9,
      hi = z + h - 11
    line(
      [
        [left, y, hi],
        [left + w * 0.38, y, hi],
      ],
      white,
      2.6,
    )
    if (type === 1) {
      repeat(3, (i) => {
        const a = hi - 12 - i * 11
        wall(left + 3, y, a - 3, 6, 6, deep, ice, 1)
        if (i < 2)
          line(
            [
              [left + 1, y, a],
              [left + 3, y, a - 2],
              [left + 8, y, a + 4],
            ],
            signal,
            1.6,
          )
        line(
          [
            [left + 12, y, a],
            [left + w * (i === 2 ? 0.45 : 0.64), y, a],
          ],
          white,
          1.15,
        )
      })
    } else if (type === 2) {
      wall(x, y, z + 10, w - 20, h - 28, deep, ice, 1)
      mark(
        [
          [left + 2, y, z + 12],
          [x - 4, y, z + h - 29],
          [x + 4, y, z + 21],
          [x + 10, y, z + 30],
          [x + w / 2 - 11, y, z + 12],
        ],
        glass,
        white,
        1.2,
      )
      dial(x + 7, y, z + h - 27, 3, signal, signal)
    } else {
      repeat(5, (i) =>
        line(
          [
            [left, y, hi - 9 - i * 6],
            [left + w * (i === 4 ? 0.37 : 0.67), y, hi - 9 - i * 6],
          ],
          ice,
          1.15,
        ),
      )
    }
  }
  function qr(x, y, z, size) {
    const u = size / 9
    for (let a = 0; a < 9; a++)
      for (let b = 0; b < 9; b++) {
        const f = (a < 3 && b < 3) || (a < 3 && b > 5) || (a > 5 && b > 5)
        if (f ? !(a % 6 === 1 && b % 6 === 1) : (a * 11 + b * 7 + a * b * 5) % 13 < 5)
          wall(x + (a - 4) * u, y, z + b * u, u * 0.98, u * 0.98, white, clear, 0)
      }
  }
  function crate(x, y, z, w, d, h, accent = false) {
    box(x, y, z, w, d, h, blue)
    lid(x, y, z + h, w * 0.16, d, accent ? signal : glass, accent ? signal : ice, 0.85)
    wall(x, y + d / 2, z + h * 0.65, w * 0.16, h * 0.35, accent ? signal : glass, accent ? signal : ice, 0.85)
    const a = x - w * 0.39,
      b = y + d / 2
    wall(a + w * 0.135, b, z + h * 0.22, w * 0.27, h * 0.28, deep, ice, 0.8)
    repeat(4, (i) =>
      line(
        [
          [a + 2 + i * w * 0.05, b, z + h * 0.27],
          [a + 2 + i * w * 0.05, b, z + h * 0.45],
        ],
        ice,
        0.75,
      ),
    )
  }
  function belt(x, y, z, w, d) {
    box(x, y, z, w, d, 12, deep)
    const count = Math.floor(w / 11)
    repeat(count, (i) => {
      const a = x - w / 2 + 6 + (i * (w - 1)) / count
      line(
        [
          [a, y - d / 2, z + 12],
          [a, y + d / 2, z + 12],
        ],
        dim,
        0.85,
      )
      dial(a, y + d / 2, z + 6, 3, blue, ice, 0.85)
    })
    for (const side of [-1, 1]) box(x + side * (w / 2 - 14), y + d / 2 - 4, z - 13, 6, 6, 13, deep)
  }
  function pin(x, y, z, r = 14) {
    ring(x, y, z, 7, signal, 1.5)
    ring(x, y, z, 12, ice, 0.8)
    const k = z + r * 2.3
    mark([[x, y, z], ...oval(x, y, k, r, r, true, -0.51, Math.PI + 0.51)], signal, white, 1.2)
    dial(x, y, k, r * 0.41, deep, white, 1.2)
  }
  function antenna(x, y, z, h = 50) {
    drum(x, y, z, 7, 5)
    drum(x, y, z + 5, 3, h - 5, deep)
    ring(x, y, z + h, 3, signal, 2, signal)
    for (const s of [-1, 1])
      for (const r of [9, 15, 21]) {
        const a = s > 0 ? 0 : Math.PI
        line(oval(x, y, z + h, r, r, true, a - 0.72, a + 0.72), s < 0 ? ice : white, 1.15)
      }
  }
  function racks(x, y, z, num = 3, w = 80, d = 48) {
    repeat(num, (i) => {
      const k = z + i * (18 + ex * 12)
      if (ex && i > 0) for (const s of [-1, 1]) guide(x + s * (w / 2 - 5), y + d / 2 - 5, k - 14, 14)
      box(x, y, k, w, d, 16, deep)
      vents(x - w / 2 + 6, y + d / 2, k + 4, Math.floor((w - 29) / 4), 8)
      for (let j = 0; j < 2; j++)
        dial(x + w / 2 - 9 - j * 7, y + d / 2, k + 8, 1.8, i === num - 1 && j === 0 ? signal : ice, clear)
      if (ex || i === num - 1) {
        lid(x, y, k + 16, w - 12, d - 12, clear, dim, 0.8)
        repeat(5, (t) =>
          line(
            [
              [x - w * 0.29 + t * 4, y - d * 0.21, k + 16],
              [x - w * 0.29 + t * 4, y + d * 0.21, k + 16],
            ],
            ice,
            0.8,
          ),
        )
        if (ex) lid(x + 10, y, k + 16, 13, 9, deep, signal, 1)
      }
    })
  }
  function chip(x, y, z, s) {
    for (const v of [-1, 1])
      repeat(9, (i) => {
        const p = ((i - 4) * s) / 10
        line(
          [
            [x + p, y + (v * s) / 2, z + 3],
            [x + p, y + v * (s / 2 + 5), z + 3],
            [x + p, y + v * (s / 2 + 6), z],
            [x + p, y + v * (s / 2 + 10), z],
          ],
          white,
          1.35,
        )
        line(
          [
            [x + (v * s) / 2, y + p, z + 3],
            [x + v * (s / 2 + 5), y + p, z + 3],
            [x + v * (s / 2 + 6), y + p, z],
            [x + v * (s / 2 + 10), y + p, z],
          ],
          white,
          1.35,
        )
      })
    box(x, y, z + 1, s, s, 7, deep)
    lid(x, y, z + 8, s * 0.79, s * 0.79, blue, ice, 1)
    lid(x, y, z + 8, s * 0.43, s * 0.43, deep, signal, 1.45)
    repeat(5, (i) =>
      line(
        [
          [x - s * 0.16 + i * s * 0.08, y - s * 0.16, z + 8],
          [x - s * 0.16 + i * s * 0.08, y + s * 0.16, z + 8],
        ],
        ice,
        0.8,
      ),
    )
  }
  function plot(x, y, z, w, h) {
    wall(x, y, z, w, h, deep, ice, 1)
    repeat(3, (i) =>
      line(
        [
          [x - w / 2, y, z + ((i + 1) * h) / 4],
          [x + w / 2, y, z + ((i + 1) * h) / 4],
        ],
        dim,
        0.7,
        true,
      ),
    )
    const values = [0.3, 0.35, 0.29, 0.48, 0.45, 0.68, 0.58, 0.62, 0.32, 0.49, 0.6, 0.84]
    line(
      values.map((v, i) => [x - w * 0.45 + (i * w * 0.9) / 11, y, z + v * h]),
      white,
      1.65,
    )
    dial(x + w * 0.45, y, z + h * 0.84, 2.4, signal, signal)
  }
  function coin(x, y, z, r = 22) {
    drum(x, y, z, r, 6, deep)
    ring(x, y, z + 6, r - 4, ice, 1.1)
    mark(
      [
        [x - 8, y, z + 6],
        [x, y - 6, z + 6],
        [x + 8, y, z + 6],
        [x, y + 6, z + 6],
      ],
      signal,
      signal,
      1,
    )
  }
  function folio(x, y, z, w, h) {
    const a = x - w / 2
    mark(
      [
        [a, y, z],
        [a, y, z + h],
        [x - 8, y, z + h],
        [x, y, z + h - 8],
        [x + w / 2, y, z + h - 8],
        [x + w / 2, y, z],
      ],
      blue,
      white,
      1.3,
    )
    page(x, y + 3, z + 5 + ex * 23, w - 15, h - 7, 1)
    mark(
      [
        [a, y, z],
        [a, y + 12, z + h * 0.72],
        [x + w / 2, y + 12, z + h * 0.72],
        [x + w / 2, y, z],
      ],
      glass,
      white,
      1.6,
    )
  }
  function mapSheet(x, y, z, w = 180, d = 110) {
    const H = (u, v, h = 0) => [x + w * u, y + d * v, z + h]
    lid(x, y, z, w, d, blue, white, 1.5)
    repeat(3, (i) => {
      const a = i * 0.31 - 0.44
      line([H(a, -0.5), H(a + 0.08, -0.16), H(a - 0.035, 0.16), H(a + 0.06, 0.5)], ice, 1)
    })
    repeat(3, (i) => {
      const b = i * 0.28 - 0.41
      line([H(-0.5, b), H(-0.23, b + 0.11), H(-0.045, b), H(0.18, b + 0.08), H(0.5, b - 0.02)], dim, 1.2)
    })
    mark(
      [
        H(-0.5, 0.26),
        H(-0.16, 0.32),
        H(0.08, -0.16),
        H(0.24, -0.17),
        H(0.35, -0.5),
        H(0.45, -0.5),
        H(0.27, -0.075),
        H(0.11, -0.04),
        H(-0.12, 0.44),
        H(-0.5, 0.35),
      ],
      deep,
      ice,
      1,
    )
    if (ex) {
      for (const u of [-0.45, 0.45]) guide(...H(u, 0.4), 23)
      lid(x, y, z + 23, w, d, glass, ice, 1)
    }
  }
  const scenes = {
    graia() {
      deck(0, 0, 0, 213, 100)
      const arr = [
        [-67, -9, 0],
        [-4, -20, 1],
        [63, -5, 2],
      ]
      for (const [x, y, t] of arr) {
        box(x, y, 6, 56, 23, 5, deep)
        if (ex) {
          guide(x - 20, y, 11, 20)
          guide(x + 20, y, 11, 20)
        }
        const k = 11 + ex * (t === 1 ? 35 : 20)
        page(x, y + 2, k, 54, t === 1 ? 77 : 60, t)
        if (t === 1) {
          for (const [u, v, c] of [
            [-12, 16, signal],
            [13, 28, white],
          ]) {
            const a = x + u,
              b = k + v
            mark(
              [
                [a, y + 2, b],
                [a + 4, y + 2, b - 12],
                [a + 7, y + 2, b - 8],
                [a + 12, y + 2, b - 7],
              ],
              c,
              deep,
              0.95,
            )
          }
        }
        line(
          [
            [x, y + 12, 6],
            [x, 29, 6],
            [0, 29, 6],
          ],
          ice,
          1.2,
        )
        ring(x, y + 12, 6, 2.4, ice, 1, deep)
      }
      track([
        [-67, 9, 6],
        [-67, 34, 6],
        [63, 34, 6],
        [63, 9, 6],
      ])
      drum(-4, 34, 6, 11, 4, deep)
      ring(-4, 34, 10, 6, signal, 1.8)
    },
    ritvela() {
      belt(0, 0, 16, 230, 43)
      for (const x of [-91, -22, 55]) {
        line(
          [
            [x, 27, 19],
            [x + 13, 27, 19],
          ],
          signal,
          1.8,
        )
        line(
          [
            [x + 11, 27, 21],
            [x + 14, 27, 19],
            [x + 11, 27, 17],
          ],
          signal,
          1.5,
        )
      }
      for (const [i, x] of [-82, -22, 46, 89].entries()) {
        const h = i < 2 ? 37 : 26,
          w = i < 2 ? 47 : 35,
          k = 28 + ex * (i % 2 ? 21 : 9)
        if (ex) guide(x, 0, 28, k - 28)
        crate(x, 0, k, w, 32, h, i === 1)
        if (ex) lid(x, 0, 28, w, 32, glass, i === 1 ? signal : ice, 0.85)
      }
      box(12, -24, 28, 7, 7, 73, deep)
      box(12, 0, 101, 14, 56, 6)
      box(12, 24, 28, 7, 7, 73, deep)
      line(
        [
          [12, -16, 101],
          [12, 0, 61],
          [12, 16, 101],
        ],
        signal,
        1.5,
      )
      dial(12, 28, 95, 2.2, signal, signal)
    },
    efestgame() {
      deck(0, 0, 0, 178, 83)
      for (const y of [-11, 4, 19]) {
        line(
          [
            [-13, y + 6, 6],
            [0, y - 4, 6],
            [13, y + 6, 6],
          ],
          ice,
          1.7,
        )
      }
      for (const s of [-1, 1]) {
        box(s * 68, 0, 6, 20, 49, 56, deep)
        box(s * 68, 0, 62, 20, 49, 4, blue)
        vents(s * 68 - 5, 25, 13, 4, 22, 3.4)
        line(
          [
            [s * 68, -11, 66],
            [s * 68, 11, 66],
          ],
          signal,
          3,
        )
        if (ex) guide(s * 68, 0, 66, 31)
      }
      const k = 51 + ex * 24
      panel(-4, 1, k, 109, 55)
      qr(-30, 1, k + 8, 37)
      line(
        [
          [-5, 1, k + 4],
          [-5, 1, k + 51],
        ],
        ice,
        1,
        true,
      )
      repeat(8, (i) =>
        line(
          [
            [5 + i * 4.4, 1, k + 8],
            [5 + i * 4.4, 1, k + 24],
          ],
          white,
          i % 3 ? 1.1 : 2.6,
        ),
      )
      line(
        [
          [5, 1, k + 38],
          [31, 1, k + 38],
        ],
        white,
        2,
      )
      mark(
        [
          [-58, 19, 46],
          [-54, 3, k + 17],
          [48, 3, k + 17],
          [58, 19, 46],
        ],
        '#ff866922',
        signal,
        1.25,
      )
      line(
        [
          [-54, 3, k + 17],
          [48, 3, k + 17],
        ],
        signal,
        2.5,
      )
    },
    hoppo() {
      for (let i = 2; i >= 0; i--) {
        const y = -i * (15 + ex * 17),
          x = -14 + i * (21 + ex * 6)
        panel(x, y, 12, 142, 88, deep)
        wall(x, y, 24, 126, 64, blue, ice, 0.85)
        repeat(12, (j) => {
          for (const z of [17, 91]) wall(x - 62 + j * 11.25, y, z, 5, 4, ice, clear, 0)
        })
        if (!i) {
          dial(x, y, 56, 23, deep, white, 1.6)
          mark(
            [
              [x - 7, y, 69],
              [x + 13, y, 56],
              [x - 7, y, 43],
            ],
            signal,
            signal,
            1.4,
          )
          line(
            [
              [x - 52, y, 32],
              [x + 52, y, 32],
            ],
            ice,
            1.1,
          )
          line(
            [
              [x - 52, y, 32],
              [x - 23, y, 32],
            ],
            signal,
            2,
          )
          dial(x - 23, y, 32, 2.4, signal, signal)
        }
        if (ex && i > 0)
          line(
            [
              [x + 71, y, 50],
              [x + 82, y, 50],
              [x + 82, y + 28, 50],
              [x + 70, y + 28, 50],
            ],
            signal,
            1.6,
            true,
          )
      }
      if (ex) {
        repeat(5, (i) => {
          const x = -65 + i * 25
          line(
            [
              [x, 0, 12],
              [x, 0, -2],
            ],
            dim,
            0.9,
            true,
          )
          box(x, -1, -15, 21, 4, 13, i < 2 ? signal : deep)
        })
      }
    },
    chuluu() {
      for (const x of [-43, 43])
        line(
          [
            [x, 8, 0],
            [x * 0.42, 2, 81],
            [x, 62, 0],
          ],
          ice,
          3.1,
        )
      dial(0, -9, 72, 59, deep, white, 1.35)
      const y = ex * 24
      dial(0, y, 72, 59, blue, white, 1.8)
      for (let r = 50; r >= 10; r -= 10)
        dial(0, y, 72, r, r === 10 ? signal : clear, r === 10 ? signal : ice, 1.05)
      repeat(24, (i) => {
        const t = angle(i, 24)
        line(
          [
            [54 * Math.cos(t), y, 72 + 54 * Math.sin(t)],
            [58 * Math.cos(t), y, 72 + 58 * Math.sin(t)],
          ],
          white,
          0.85,
        )
      })
      const x = 123 + ex * 12
      panel(x, -6, 35, 58, 97, deep)
      wall(x, -6, 44, 48, 75, blue, ice, 1)
      line(
        [
          [x - 9, -6, 125],
          [x + 9, -6, 125],
        ],
        ice,
        1.4,
      )
      line(
        [
          [x - 8, -6, 40],
          [x + 8, -6, 40],
        ],
        white,
        1.7,
      )
      repeat(4, (i) => {
        const a = 54 + i * 10
        dial(x - 16, -6, a, 2.6, i === 2 ? signal : ice, clear)
        line(
          [
            [x - 9, -6, a],
            [x + 14, -6, a],
          ],
          ice,
          1.4,
        )
      })
      plot(x, -6, 93, 37, 20)
      line(
        [
          [0, y, 72],
          [65, y, 72],
          [80, -6, 74],
          [x - 16, -6, 74],
        ],
        signal,
        1.4,
        true,
      )
      if (ex)
        line(
          [
            [-59, -9, 72],
            [-59, y, 72],
          ],
          ice,
          1,
          true,
        )
    },
    looca() {
      const k = ex * 21
      panel(-30, -12, 5 + k, 144, 87, blue)
      wall(-30, -12, 62 + k, 135, 14, deep, white, 0.8)
      wall(-76, -12, 28 + k, 24, 17, glass, ice, 1.2)
      for (const t of [-1, 1])
        line(
          [
            [-76 + t * 6, -12, 28 + k],
            [-76 + t * 6, -12, 45 + k],
          ],
          ice,
          0.95,
        )
      repeat(4, (i) =>
        line(
          [
            [-88 + i * 28, -12, 19 + k],
            [-70 + i * 28, -12, 19 + k],
          ],
          white,
          2.25,
        ),
      )
      repeat(4, (i) => coin(65, 7, 2 + i * (6 + ex * 6), 24))
      repeat(2, (i) => coin(38, 34, 2 + i * 6, 21))
      line(
        [
          [0, -12, 46 + k],
          [11, -12, 55 + k],
          [22, -12, 46 + k],
          [11, -12, 37 + k],
          [0, -12, 46 + k],
        ],
        signal,
        2.6,
      )
      if (ex)
        track([
          [-77, -12, 26],
          [-77, -12, 4],
          [9, -12, 4],
          [9, 34, 4],
          [17, 34, 4],
        ])
    },
    uzorutum() {
      mapSheet(0, 0, 0, 205, 123)
      const k = ex * 23
      mark(
        [
          [-6, -61, k],
          [94, -61, k],
          [94, -12, k],
          [41, 12, k],
          [-6, 0, k],
        ],
        '#ff866928',
        signal,
        1.35,
      )
      track([
        [-68, 37, k],
        [-37, 37, k],
        [-37, 12, k],
        [22, 12, k],
        [22, -29, k],
        [48, -29, k],
      ])
      pin(48, -29, k, 16)
      crate(-68, 37, k, 34, 29, 26)
    },
    oneself() {
      for (let i = 1; i >= 0; i--) {
        const x = i ? 49 : -27,
          y = i ? -20 - ex * 24 : 20,
          z = i ? 46 + ex * 12 : 22,
          s = i ? -1 : 1
        panel(x, y, z, 108, 56, i ? deep : blue)
        mark(
          [
            [x - s * 35, y, z + 1],
            [x - s * 36, y, z - 15],
            [x - s * 16, y, z + 1],
          ],
          blue,
          white,
          1,
        )
        dial(x - 28, y, z + 29, 12, deep, ice, 1.1)
        dial(x - 28, y, z + 32, 4, ice, ice)
        line(oval(x - 28, y, z + 21, 7, 5, true, 0, Math.PI), ice, 1.5)
        repeat(3, (j) =>
          line(
            [
              [x - 9, y, z + 38 - j * 9],
              [x + (j === 2 ? 18 : 39), y, z + 38 - j * 9],
            ],
            !i && j === 2 ? signal : ice,
            2,
          ),
        )
      }
      if (ex)
        track([
          [28, 21, 48],
          [82, 21, 48],
          [82, -40, 48],
          [82, -40, 60],
        ])
    },
    core() {
      deck(0, 0, 0, 153, 107)
      for (const s of [-1, 1])
        repeat(5, (i) => {
          const a = i * 9 - 18
          line(
            [
              [s * 31, a, 6],
              [s * 53, a, 6],
              [s * 63, a + s * 8, 6],
              [s * 70, a + s * 8, 6],
            ],
            i === 2 ? signal : ice,
            1.1,
          )
          ring(s * 70, a + s * 8, 6, 1.9, white, 0.8)
        })
      if (ex) for (const s of [-1, 1]) guide(s * 32, 24, 6, 19)
      chip(0, 0, 6 + ex * 19, 65)
      const k = 27 + ex * 39
      panel(-2, 0, k, 92, 54, deep)
      dial(-21, 0, k + 27, 16, blue, white, 1.2)
      mark(
        [
          [-26, 0, k + 36],
          [-26, 0, k + 18],
          [-13, 0, k + 27],
        ],
        signal,
        signal,
        1.2,
      )
      repeat(4, (i) =>
        line(
          [
            [3, 0, k + 39 - 8 * i],
            [i === 3 ? 21 : 33, 0, k + 39 - 8 * i],
          ],
          ice,
          1.25,
        ),
      )
      line(
        [
          [-2, 0, 14 + ex * 19],
          [-2, 0, k],
        ],
        white,
        2,
      )
      if (ex) {
        box(0, 0, 55, 54, 54, 3, glass)
        lid(0, 0, 58, 37, 37, clear, white, 1)
      }
    },
    geekfest() {
      deck(0, 0, 0, 163, 93)
      if (ex) {
        chip(0, 0, 6, 39)
        for (const s of [-1, 1]) guide(68 * s, 39, 6, 30)
      }
      const z = 6 + ex * 30
      box(0, 0, z, 163, 93, 16, deep)
      lid(0, 0, z + 16, 150, 81, clear, dim, 0.85)
      drum(-40, 0, z + 16, 22, 5)
      drum(-40, 0, z + 21, 16, 4)
      drum(-40, 0, z + 25, 6, 38, deep)
      dial(-40, 0, z + 73, 19, signal, white, 1.5)
      line(oval(-40, 0, z + 73, 14, 14, true, 1.9, 2.95), white, 2.5)
      for (const x of [16, 42])
        for (const y of [-15, 12]) {
          drum(x, y, z + 16, 10, 5, deep)
          ring(x, y, z + 21, 8, ice, 1.3, y === 12 && x === 42 ? signal : blue)
        }
      vents(-68, 47, z + 4, 12, 7)
      wall(55, 47, z + 6, 23, 4, deep, ice, 0.95)
    },
    skintime() {
      drum(0, 0, 0, 76, 6, deep)
      ring(0, 0, 6, 66, dim, 0.95)
      drum(-24, 6, 6, 31, 40, glass)
      drum(-24, 6, 46 + ex * 12, 30, 9, deep)
      drum(-24, 6, 55 + ex * 12, 13, 9, deep)
      drum(-24, 6, 64 + ex * 21, 9, 31, blue)
      box(-14, 6, 95 + ex * 21, 37, 10, 7, deep)
      line(
        [
          [2, 6, 95 + ex * 21],
          [2, 6, 88 + ex * 21],
        ],
        signal,
        2.6,
      )
      dial(-24, 36, 26, 8, glass, white, 1.1)
      line(
        [
          [-24, 6, 8],
          [-24, 6, 75 + ex * 23],
        ],
        ice,
        1,
        true,
      )
      drum(41, -10, 6, 24, 19, glass)
      drum(41, -10, 25 + ex * 20, 25, 9, deep)
      ring(41, -10, 34 + ex * 20, 17, signal, 1.5)
      if (ex) guide(41, -10, 25, 19)
    },
    drivee() {
      deck(0, 0, 0, 193, 81)
      const z = 6 + ex * 20
      for (const s of [-1, 1]) {
        box(84 * s, -9, 6, 7, 9, 82, deep)
        repeat(5, (i) =>
          line(
            [
              [s * 84 - 3, -4, 8 + i * 15],
              [s * 84 + 3, -4, 21 + i * 15],
            ],
            ice,
            0.8,
          ),
        )
        if (ex) guide(84 * s, -9, 88, 20)
      }
      box(0, -8, z + 82, 184, 12, 8, blue)
      panel(0, -5, z + 17, 131, 62, deep)
      const k = z + 48
      for (const s of [-1, 1])
        line(
          [
            [s * 26, -5, k + 14],
            [s * 43, -5, k],
            [s * 26, -5, k - 14],
          ],
          white,
          3,
        )
      line(
        [
          [-10, -5, k - 19],
          [10, -5, k + 19],
        ],
        signal,
        3,
      )
      for (const s of [-1, 1]) {
        box(s * 67, 18, 6, 19, 18, 22, deep)
        dial(s * 67, 27, 17, 6, blue, white, 1)
        dial(s * 67, 27, 17, 2, ice, ice)
      }
      box(-5, 25, 6, 70, 24, 5, deep)
    },
    epc() {
      for (const s of [-1, 1]) {
        const a = s * 37
        mark(
          [
            [a, 0, 67],
            [s * 64, -18, 119],
            [s * 47, -18, 119],
            [a - s * 13, 0, 67],
          ],
          glass,
          white,
          1.25,
        )
        repeat(4, (i) =>
          line(
            [
              [s * (43 + 4 * i), -10, 88 + 7 * i],
              [s * (36 + 4 * i), -10, 88 + 7 * i],
            ],
            ice,
            0.9,
          ),
        )
      }
      const y = ex * 26
      panel(0, 0, 0, 123, 78, deep)
      if (ex)
        for (const s of [-1, 1])
          line(
            [
              [s * 54, 0, 4],
              [s * 54, y, 4],
            ],
            ice,
            1,
            true,
          )
      page(0, y + 2, 3, 112, 68)
      wall(25, y + 2, 12, 44, 49, blue, blue, 1)
      qr(25, y + 2, 16, 39)
      for (const s of [-1, 1]) wall(s * 33, y + 2, 63, 14, 4, signal, signal, 1)
    },
    monument() {
      deck(0, 0, 0, 152, 89)
      const q = ex * 15
      box(0, 0, 6, 106, 67, 8, deep)
      box(0, 0, 14 + q, 89, 55, 9, blue)
      box(0, 0, 23 + q, 60, 41, 25, deep)
      wall(0, 20.5, 28 + q, 42, 14, glass, ice, 0.95)
      repeat(4, (i) =>
        line(
          [
            [-14, 20.5, 31 + q + 2.4 * i],
            [12, 20.5, 31 + q + 2.4 * i],
          ],
          ice,
          0.8,
        ),
      )
      const z = 48 + 2 * q
      if (ex) {
        guide(-23, 14, 48 + q, q)
        guide(23, 14, 48 + q, q)
      }
      mark(
        [
          [-20, 14, z],
          [20, 14, z],
          [10, 9, z + 57],
          [0, 0, z + 76],
          [-10, 9, z + 57],
        ],
        blue,
        white,
        1.4,
      )
      mark(
        [
          [20, 14, z],
          [20, -14, z],
          [10, -9, z + 57],
          [0, 0, z + 76],
          [10, 9, z + 57],
        ],
        deep,
        ice,
        1.3,
      )
      line(
        [
          [0, 14, z + 7],
          [0, 11, z + 58],
        ],
        ice,
        0.95,
      )
      line(
        [
          [-10, 9, z + 57],
          [10, 9, z + 57],
          [10, -9, z + 57],
        ],
        signal,
        1.9,
      )
    },
    amga() {
      mapSheet(0, 0, 0, 195, 119)
      const k = ex * 23
      for (const [x, y] of [
        [-55, -9],
        [74, 30],
      ]) {
        box(x, y, k, 28, 21, 14, deep)
        mark(
          [
            [x - 17, y + 12, k + 14],
            [x, y + 12, k + 26],
            [x + 17, y + 12, k + 14],
          ],
          blue,
          white,
          1,
        )
        mark(
          [
            [x, y + 12, k + 26],
            [x, y - 12, k + 26],
            [x + 17, y - 12, k + 14],
            [x + 17, y + 12, k + 14],
          ],
          blue,
          white,
          1,
        )
        wall(x, y + 11, k, 5, 9, glass, ice, 1)
      }
      box(41, -29, k, 34, 24, 6, deep)
      box(41, -29, k + 6, 24, 18, 9, blue)
      mark(
        [
          [31, -20, k + 15],
          [51, -20, k + 15],
          [46, -25, k + 42],
          [41, -29, k + 50],
          [36, -25, k + 42],
        ],
        blue,
        white,
        1.25,
      )
      mark(
        [
          [51, -20, k + 15],
          [51, -38, k + 15],
          [46, -33, k + 42],
          [41, -29, k + 50],
          [46, -25, k + 42],
        ],
        deep,
        ice,
        1,
      )
      for (const [x, y] of [
        [-71, 34],
        [-3, -32],
        [20, 36],
        [63, 5],
      ]) {
        line(
          [
            [x, y, k],
            [x, y, k + 10],
          ],
          ice,
          1.55,
        )
        mark(
          [
            [x - 8, y, k + 6],
            [x, y, k + 27],
            [x + 8, y, k + 6],
          ],
          deep,
          ice,
          1.25,
        )
      }
      pin(-23, 17, k, 12)
    },
    volleyball() {
      const h = 55 + ex * 14
      for (const x of [-103, 103]) {
        drum(x, -17, 0, 10, 4)
        drum(x, -17, 4, 2.5, 84, blue)
        line(
          [
            [x, -17, 80],
            [x, -17, 90],
          ],
          signal,
          3,
        )
      }
      wall(0, -17, 30, 206, 49, glass, ice, 1.15)
      repeat(21, (i) =>
        line(
          [
            [-100 + i * 10, -17, 30],
            [-100 + i * 10, -17, 79],
          ],
          ice,
          0.65,
        ),
      )
      repeat(4, (i) =>
        line(
          [
            [-103, -17, 40 + i * 10],
            [103, -17, 40 + i * 10],
          ],
          ice,
          0.65,
        ),
      )
      line(
        [
          [-103, -17, 79],
          [103, -17, 79],
        ],
        white,
        3,
      )
      const y = 24 + ex * 30
      if (ex) {
        line(
          [
            [0, -17, 54],
            [0, y, h],
          ],
          signal,
          1.45,
          true,
        )
        dial(0, -17, 54, 8, deep, signal, 1.5)
        line(
          [
            [0, -17, 46],
            [0, -17, 6],
          ],
          ice,
          0.85,
          true,
        )
        ring(0, -17, 6, 12, signal, 1.2)
        ring(0, y, 6, 32, ice, 0.8)
      }
      dial(0, y, h, 43, blue, white, 2.3)
      for (let j = 0; j < 3; j++) {
        const a = angle(j, 3)
        for (const m of [0, 1, 2]) {
          const curve = Array.from({ length: 21 }, (_, i) => {
            const t = i / 20,
              r = 43 * (m === 0 ? t : 0.35 + m * 0.1 + t * (0.65 - m * 0.1)),
              b = a + t * 0.85 + m * 0.34
            return [r * Math.cos(b), y, h + r * Math.sin(b)]
          })
          line(curve, j === 1 && m === 0 ? signal : white, m === 0 ? 1.8 : 1.15)
        }
      }
    },
    smartom() {
      const k = ex * 20
      deck(0, 0, 0, 201, 86)
      for (let j = 0; j < 3; j++) {
        const z = 6 + j * (14 + k * 0.5)
        drum(-64, 0, z, 23, 14, deep)
        dial(-66, 23, z + 6, 1.8, j === 1 ? signal : ice, clear)
      }
      box(33, -10, 6, 70, 14, 8, deep)
      if (ex) for (const x of [10, 50]) guide(x, -10, 14, k)
      panel(35, -9, 14 + k, 100, 70, deep)
      wall(35, -9, 18 + k, 90, 49, blue, ice, 1)
      for (const x of [-3, 4, 11]) dial(x, -9, 75 + k, 1.6, ice, clear)
      repeat(4, (i) =>
        line(
          [
            [0, -9, 56 + k - i * 8],
            [i === 3 ? 17 : 34, -9, 56 + k - i * 8],
          ],
          white,
          1.2,
        ),
      )
      wall(57, -9, 29 + k, 27, 28, glass, ice, 1)
      line(
        [
          [48, -9, 43 + k],
          [54, -9, 36 + k],
          [66, -9, 51 + k],
        ],
        signal,
        2,
      )
      track([
        [-64, 24, 6],
        [-64, 31, 6],
        [36, 31, 6],
        [36, 0, 6],
      ])
    },
    monitoring() {
      const z = ex * 23
      box(0, 0, 0, 62, 45, 5, deep)
      box(0, 0, 5, 15, 12, 19, deep)
      if (ex) {
        guide(0, 0, 24, z)
        chip(0, 5, 6, 22)
      }
      panel(0, 0, 24 + z, 177, 85, deep)
      plot(-27, 0, 37 + z, 101, 57)
      for (const j of [0, 1]) {
        const x = 52,
          h = 47 + j * 32 + z
        line(oval(x, 0, h, 13, 13, true, 0, Math.PI), ice, 2)
        line(
          [
            [x, 0, h],
            [x + 7 * (j ? 1 : -1), 0, h + 8],
          ],
          signal,
          1.8,
        )
        dial(x, 0, h, 2, signal, signal)
        line(
          [
            [x - 16, 0, h - 5],
            [x + 16, 0, h - 5],
          ],
          dim,
          1,
        )
      }
      dial(0, 0, 31 + z, 1.5, signal, signal)
    },
    proxmox() {
      deck(0, 0, 0, 188, 80)
      racks(0, 0, 6, 2, 161, 55)
      const z = 45 + ex * 34
      for (const x of [-55, 0, 55]) {
        if (ex) guide(x, 0, z - 24, 24)
        box(x, 0, z, 42, 38, 34, glass)
        wall(x, 19, z + 8, 28, 19, deep, ice, 1.1)
        line(
          [
            [x - 8, 19, z + 21],
            [x - 3, 19, z + 17],
            [x - 8, 19, z + 13],
          ],
          white,
          1.3,
        )
        line(
          [
            [x, 19, z + 13],
            [x + 8, 19, z + 13],
          ],
          x === 0 ? signal : ice,
          1.8,
        )
      }
    },
    cloud() {
      const k = 64 + ex * 17
      const pts = [
        [-70, 0],
        [-79, 4],
        [-86, 13],
        [-86, 27],
        [-79, 36],
        [-71, 41],
        [-59, 41],
        [-56, 52],
        [-49, 60],
        [-38, 64],
        [-26, 62],
        [-17, 55],
        [-9, 71],
        [5, 79],
        [19, 79],
        [33, 73],
        [43, 61],
        [47, 45],
        [60, 46],
        [75, 39],
        [84, 28],
        [84, 14],
        [77, 4],
        [66, 0],
      ]
      const face = pts.map(([x, z]) => [x, -10, k + z * 0.67])
      mark(
        face.map(([x, y, z]) => [x, y - 13, z]),
        deep,
        ice,
        1.2,
      )
      mark(face, blue, white, 1.7)
      for (const i of [9, 14, 20, 23]) {
        const [x, y, z] = face[i]
        line(
          [
            [x, y, z],
            [x, y - 13, z],
          ],
          ice,
          0.95,
        )
      }
      for (const x of [-66, 0, 66]) {
        line(
          [
            [x, -10, k],
            [x, -10, 33],
            [x, 3, 33],
          ],
          x === 0 ? signal : white,
          1.45,
          true,
        )
        if (x === 0) {
          drum(x, 4, 0, 20, 12)
          drum(x, 4, 12, 20, 12)
          drum(x, 4, 24, 20, 9)
        } else racks(x, 3, 0, 2, 45, 29)
      }
    },
    platform() {
      const k = ex * 22
      deck(0, 0, 0, 179, 97)
      for (const s of [-1, 1])
        for (const t of [-1, 1]) {
          const x = s * 67,
            y = t * 35
          drum(x, y, 6, 5, 27, deep)
          if (ex) guide(x, y, 33, k)
        }
      deck(0, 0, 33 + k, 161, 85)
      for (const [x, y] of [
        [-48, -10],
        [35, -9],
        [-1, 17],
      ])
        chip(x, y, 39 + k, 26)
      track([
        [-48, 10, 39 + k],
        [-48, 27, 39 + k],
        [-24, 27, 39 + k],
      ])
    },
    gitops() {
      deck(0, 0, 0, 213, 90)
      const z = 6 + ex * 25
      line(
        [
          [-85, 0, 6],
          [84, 0, 6],
        ],
        white,
        2,
      )
      const path = [
        [-54, 0, 6],
        [-29, -33, 6],
        [29, -33, 6],
        [54, 0, 6],
      ]
      line(path, signal, 2)
      for (const [x, y] of [
        [-84, 0],
        [-54, 0],
        [-29, -33],
        [29, -33],
        [54, 0],
        [84, 0],
      ]) {
        if (ex) guide(x, y, 6, z - 6)
        drum(x, y, z, 9, y < 0 ? 19 : 9, deep)
        ring(x, y, z + (y < 0 ? 19 : 9), 5, y < 0 ? signal : ice, 1.4)
      }
      if (ex)
        line(
          path.map(([x, y]) => [x, y, z + 9]),
          signal,
          1.5,
          true,
        )
      box(0, 20, z, 39, 29, 21, deep)
      line(
        [
          [-10, 34.5, z + 11],
          [-2, 34.5, z + 5],
          [10, 34.5, z + 17],
        ],
        signal,
        2.8,
      )
    },
    gefest() {
      racks(-42, -10, 0, 3, 99, 59)
      const z = ex * 11
      dial(48, 19, 48 + z, 47, deep, white, 1.8)
      dial(48, 19, 48 + z, 41, blue, ice, 1.1)
      repeat(21, (i) => {
        const t = (1.2 - (1.4 * i) / 20) * Math.PI
        const p = (r) => [48 + r * Math.cos(t), 19, 48 + z + r * Math.sin(t)]
        line([p(37), p(i % 5 === 0 ? 28 : 32)], i > 15 ? signal : white, 1.25)
      })
      line(
        [
          [48, 19, 48 + z],
          [69, 19, 70 + z],
        ],
        signal,
        2.8,
      )
      dial(48, 19, 48 + z, 5, deep, white, 1.4)
      wall(48, 19, 25 + z, 25, 8, deep, ice, 0.9)
    },
    status() {
      panel(0, -4, 11, 187, 76, deep)
      for (let i = 0; i < 3; i++) {
        const y = ex * (3 - i) * 11,
          z = 26 + i * 23
        if (ex) {
          wall(0, y, z - 10, 171, 20, blue, ice, 0.85)
          line(
            [
              [-85, -4, z],
              [-85, y, z],
            ],
            ice,
            1,
            true,
          )
        }
        dial(-72, y, z, 5, i === 1 ? signal : ice, white, 1)
        repeat(20, (j) =>
          wall(-55 + j * 7, y, z - 7, 4, 14, i === 1 && j > 11 && j < 15 ? signal : glass, ice, 0.75),
        )
        if (ex)
          line(
            [
              [83, -4, z],
              [83, y, z],
            ],
            ice,
            1,
            true,
          )
      }
    },
    cerber() {
      racks(-20, 0, 0, 3, 137, 64)
      const x = 52,
        y = 29 + ex * 26,
        z = ex * 11
      mark(
        [
          [x - 39, y, z + 86],
          [x, y, z + 98],
          [x + 39, y, z + 86],
          [x + 36, y, z + 42],
          [x + 27, y, z + 26],
          [x, y, z + 6],
          [x - 27, y, z + 26],
          [x - 36, y, z + 42],
        ],
        deep,
        white,
        1.9,
      )
      mark(
        [
          [x - 32, y, z + 81],
          [x, y, z + 91],
          [x + 32, y, z + 81],
          [x + 28, y, z + 42],
          [x, y, z + 15],
          [x - 28, y, z + 42],
        ],
        blue,
        ice,
        0.95,
      )
      line(
        [
          [x - 14, y, z + 61],
          [x - 14, y, z + 72],
          [x - 8, y, z + 79],
          [x + 8, y, z + 79],
          [x + 14, y, z + 72],
          [x + 14, y, z + 61],
        ],
        white,
        2.5,
      )
      wall(x, y, z + 37, 36, 25, deep, white, 1.4)
      dial(x, y, z + 52, 3.5, signal, signal)
      line(
        [
          [x, y, z + 52],
          [x, y, z + 44],
        ],
        signal,
        2.4,
      )
    },
    selfhost() {
      deck(0, 0, 0, 169, 98)
      racks(-9, 0, 6, 2, 92, 47)
      const z = ex * 33
      for (const y of [-35, 35]) {
        line(
          [
            [-70, y, 6],
            [-70, y, 61 + z],
            [0, y, 104 + z],
            [70, y, 61 + z],
            [70, y, 6],
          ],
          white,
          1.8,
        )
      }
      mark(
        [
          [0, -35, 104 + z],
          [0, 35, 104 + z],
          [76, 35, 57 + z],
          [76, -35, 57 + z],
        ],
        glass,
        white,
        1.4,
      )
      mark(
        [
          [0, -35, 104 + z],
          [0, 35, 104 + z],
          [-76, 35, 57 + z],
          [-76, -35, 57 + z],
        ],
        glass,
        ice,
        1.4,
      )
      antenna(61, 16, 6, 47)
    },
    'anti-magick'() {
      const cube = (x, y, z, s) => {
        box(x, y, z, s, s, s, blue)
        repeat(3, (i) =>
          wall(
            x - s * 0.23 + (i % 2) * s * 0.45,
            y + s / 2,
            z + s * (0.18 + 0.23 * i),
            s * 0.18,
            s * 0.15,
            glass,
            dim,
            0.7,
          ),
        )
      }
      for (let i = -2; i <= 2; i++) {
        const h = Math.abs(i) > 1 ? 1 : 2
        repeat(h, (j) => cube(i * 30, 0, 30 * j, 30))
      }
      const k = 67 + ex * 22
      if (ex) for (const s of [-1, 1]) guide(21 * s, 20, 60, 23)
      cube(0, 0, k, 44)
      const r = k + 22
      mark(
        [
          [0, 22, r + 16],
          [4, 22, r + 4],
          [16, 22, r],
          [4, 22, r - 4],
          [0, 22, r - 16],
          [-4, 22, r - 4],
          [-16, 22, r],
          [-4, 22, r + 4],
        ],
        signal,
        white,
        1.3,
      )
      for (const s of [-1, 1]) {
        cube(s * 55, -3, k + 9, 10)
        cube(s * 38, 14, k + 37, 6)
      }
    },
    presentation() {
      const z = ex * 17
      for (const x of [-59, 59])
        line(
          [
            [x, 3, 0],
            [0, 4, 42],
            [0, 4, 56 + z],
          ],
          palette ? deep : ice,
          2.5,
        )
      if (ex) {
        panel(24, -25, 51 + z, 166, 86, blue)
        plot(24, -25, 61 + z, 141, 65)
        line(
          [
            [107, -25, 51 + z],
            [83, 0, 36 + z],
          ],
          ice,
          1.1,
          true,
        )
      }
      box(0, -4, 122 + z, 179, 7, 6, deep)
      panel(0, 0, 36 + z, 166, 86, deep)
      wall(-36, 0, 48 + z, 65, 59, blue, ice, 1)
      mark(
        [
          [-63, 0, 52 + z],
          [-43, 0, 81 + z],
          [-27, 0, 64 + z],
          [-18, 0, 78 + z],
          [-7, 0, 52 + z],
        ],
        glass,
        white,
        1.3,
      )
      dial(-25, 0, 91 + z, 7, signal, signal, 1.1)
      repeat(5, (i) =>
        line(
          [
            [13, 0, 101 + z - i * 9],
            [i === 4 ? 38 : 66, 0, 101 + z - i * 9],
          ],
          i === 0 ? white : ice,
          i === 0 ? 3 : 1.15,
        ),
      )
      if (ex)
        line(
          [
            [61, 11, 22],
            [72, 11, 36],
            [72, 0, 48 + z],
          ],
          signal,
          1.5,
          true,
        )
      box(57, 15, 0, 52, 27, 18, deep)
      dial(44, 29, 9, 6, blue, white, 1.1)
      vents(59, 29, 5, 5, 8)
    },
    console() {
      deck(0, 0, 0, 189, 93)
      const k = ex * 28
      if (ex) {
        chip(0, 0, 6, 40)
        for (const x of [-73, 73]) guide(x, 29, 6, 28)
      }
      box(0, 0, 6 + k, 184, 89, 10, deep)
      for (let j = 0; j < 6; j++) {
        const x = -76 + j * 15
        line(
          [
            [x, -26, 16 + k],
            [x, 32, 16 + k],
          ],
          white,
          1.45,
        )
        repeat(8, (i) =>
          line(
            [
              [x + 3, -24 + i * 7, 16 + k],
              [x + 6, -24 + i * 7, 16 + k],
            ],
            ice,
            0.85,
          ),
        )
        const y = [14, -12, 0, 25, -19, -6][j]
        box(x, y, 16 + k, 10, 7, 5, deep)
        lid(x, y, 21 + k, 9, 5, j === 1 ? signal : ice, clear, 0)
        drum(x, -34, 16 + k, 4, 4)
      }
      for (const x of [22, 42, 62])
        for (const y of [-26, -8, 10, 28]) {
          box(x, y, 16 + k, 16, 14, 4, deep)
          lid(x, y, 20 + k, 13, 11, x === 42 && y === 10 ? signal : glass, ice, 0.9)
        }
      vents(-80, 44.5, 8 + k, 16, 5)
    },
    bbteam() {
      const y = ex * 38
      for (const s of [-1, 1]) {
        const p = (a, b, z = 0) => [s * a, b, z + a * 0.29]
        if (ex) {
          for (const b of [-46, 46]) {
            const a = p(85, b)
            guide(...a, y)
          }
        }
        for (let j = 0; j < 3; j++) {
          const z = j * 3 + (j === 2 ? y : 0)
          mark([p(0, -52, z), p(91, -52, z), p(91, 52, z), p(0, 52, z)], j === 2 ? blue : deep, white, 1.2)
          if (j === 1 && ex) repeat(6, (i) => line([p(12, i * 14 - 29, z), p(71, i * 14 - 29, z)], ice, 0.85))
        }
        const u = 6 + y
        for (const t of [-1, 1]) {
          const v = t * 22
          mark([p(9, v - 19, u), p(83, v - 19, u), p(83, v + 19, u), p(9, v + 19, u)], deep, ice, 1)
          if (t === s) {
            repeat(5, (i) => line([p(17 + i * 4, v - 13, u), p(44 + i * 4, v + 14, u)], dim, 0.95))
            mark([p(29, v - 2, u), p(45, v - 14, u), p(70, v - 1, u), p(51, v + 11, u)], glass, white, 1.3)
          } else {
            repeat(4, (i) =>
              line([p(15, v - 11 + i * 7, u), p(i === 3 ? 48 : 75, v - 11 + i * 7, u)], ice, 1.1),
            )
          }
        }
      }
      line(
        [
          [0, -52, y + 8],
          [0, 52, y + 8],
          [0, 72, y + 3],
        ],
        signal,
        3,
      )
    },
    nft() {
      const k = ex * 23
      drum(0, 0, 0, 65, 7, deep)
      drum(0, 0, 7, 55, 5)
      ring(0, 0, 12, 44, dim, 1.1)
      ring(0, 0, 12, 34, signal, 1.35)
      const p = (i) => [44 * Math.cos(angle(i, 7)), 44 * Math.sin(angle(i, 7)), 76 + k]
      const q = (i) => [26 * Math.cos(angle(i, 7)), 26 * Math.sin(angle(i, 7)), 96 + k]
      for (const i of [4, 5, 6, 3, 0, 2, 1]) {
        mark([[0, 0, 23 + k], p(i), p(i + 1)], i % 2 ? blue : deep, ice, 1.3)
        mark([p(i), q(i), q(i + 1), p(i + 1)], i % 2 ? top : blue, white, 1.3)
      }
      mark(
        Array.from({ length: 7 }, (_, i) => q(i)),
        glass,
        white,
        1.5,
      )
      if (ex)
        for (let i = 0; i < 3; i++) {
          const t = angle(i, 3)
          guide(Math.cos(t) * 36, Math.sin(t) * 36, 12, 40)
        }
      line(
        [
          [0, 0, 14],
          [0, 0, 23 + k],
        ],
        signal,
        1.7,
        true,
      )
    },
    formflow() {
      folio(-65, -4, 0, 83, 70)
      const z = 6 + ex * 18
      track([
        [-43, 15, 3],
        [0, 15, 3],
        [0, -11, 3],
        [48, -11, 3],
      ])
      for (let i = 2; i >= 0; i--) {
        const y = -i * (6 + ex * 14),
          x = 55 + i * 5
        page(x, y, z, 74, 87, i === 0 ? 1 : 0)
        if (i === 0) {
          line(
            [
              [x - 26, y, z + 17],
              [x + 23, y, z + 17],
            ],
            ice,
            0.95,
          )
          line(
            [
              [x - 26, y, z + 11],
              [x + 8, y, z + 11],
            ],
            ice,
            0.95,
          )
        }
      }
    },
    cerberai() {
      deck(0, 0, 0, 157, 87)
      const k = 6 + ex * 25
      if (ex) {
        chip(0, 0, 6, 38)
        for (const s of [-1, 1]) guide(57 * s, 29, 6, 25)
      }
      for (const s of [-1, 1]) box(s * 57, 0, k, 10, 27, 30, deep)
      box(0, 0, k, 102, 47, 59, blue)
      wall(0, 24, k + 14, 88, 37, deep, white, 1.35)
      for (const s of [-1, 1]) {
        dial(s * 23, 24, k + 33, 9, glass, ice, 1.4)
        dial(s * 23, 24, k + 33, 4, signal, signal, 1.1)
      }
      vents(-12, 24, k + 5, 7, 4)
      antenna(0, 0, k + 59, 23)
    },
  }
  if (!Object.hasOwn(scenes, id)) return ''
  scenes[id]()
  // Frame the artwork after projection so line weights remain consistent for
  // objects of different sizes. Dimension lines belong to the blueprint only.
  const dx = maxX - minX,
    dy = maxY - minY
  const scale = Math.min(326 / dx, 176 / dy)
  const left = n(210 - (dx * scale) / 2),
    right = n(210 + (dx * scale) / 2)
  const upper = n(105 - (dy * scale) / 2),
    lower = n(105 + (dy * scale) / 2)
  const transform = `translate(${n(left - scale * minX)} ${n(upper - scale * minY)}) scale(${scale.toFixed(5)})`
  let measures = ''
  if (!palette) {
    const a = left - 20,
      b = right + 14
    const upperTick = n(left + (upperX - minX) * scale - 5)
    const lowerTick = n(left + (lowerX - minX) * scale - 5)
    const span = (lower - upper) * 0.43
    measures =
      `<g fill="none" stroke="${ice}" stroke-width=".82" opacity=".77">` +
      `<path d="M${a} ${upper} V${lower} M${a - 5} ${upper + 5} l10 -10 M${a - 5} ${lower + 5} l10 -10"/>` +
      `<path d="M${a - 5} ${upper} H${upperTick} M${a - 5} ${lower} H${lowerTick} M${b} ${upper + 29} v${n(span)}" opacity=".65" stroke-dasharray="3 4"/>` +
      `<path d="M${b - 5} ${upper + 25} h10 m-5 -5 v10 M${b - 5} ${n(upper + 33 + span)} h10 m-5 -5 v10"/></g>`
  }
  const dash = ` stroke-dasharray="${n(4 / scale)} ${n(4 / scale)}"`
  const art = strokes
    .map(
      ([d, fill, stroke, width, dashed]) =>
        `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${n(width / scale)}"${dashed ? dash : ''}/>`,
    )
    .join('')
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 210" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    `${background}${measures}<g transform="${transform}">${art}</g></svg>`
  )
}

export { plate }
