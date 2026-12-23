// The strings from the Cadenza film. Each one rests, and rings when a pointer crosses it.
// attachStrings(root) adds them to the rendered markdown, so the content files need no extra markup.
const MODES = 7
const NS = "http://www.w3.org/2000/svg"

function makeString(host, { lines = 1, className = "" } = {}) {
  const svg = document.createElementNS(NS, "svg")
  svg.setAttribute("class", `string ${className}`)
  svg.setAttribute("aria-hidden", "true")
  const paths = Array.from({ length: lines }, () => svg.appendChild(document.createElementNS(NS, "path")))
  host.appendChild(svg)
  return {
    svg,
    visible: false,
    w: 0,
    h: 0,
    strings: paths.map((path, i) => ({
      path,
      kind: lines > 1 ? i % 4 : Math.floor(Math.random() * 4), // which wave it carries
      seed: i * 1.7 + Math.random() * 6,
      amp: new Array(MODES).fill(0), // how strongly each overtone rings
      t0: 0,
    })),
  }
}

function pluck(s, x, force, now) {
  for (let m = 1; m <= MODES; m++) {
    const left = s.amp[m - 1] * Math.exp(-((now - s.t0) / 1000) * (0.9 + m * 0.35))
    s.amp[m - 1] = Math.max(-1, Math.min(1, left * 0.5 + (force * Math.sin(m * Math.PI * x) * 1.5) / m))
  }
  s.t0 = now
}

function draw(item, now, still) {
  const { w, h, strings } = item
  if (!w) return
  const n = Math.max(24, Math.min(140, Math.round(w / 9)))
  const t = now / 1000
  strings.forEach((s, i) => {
    const age = (now - s.t0) / 1000
    const many = strings.length > 1
    // the film's motion: a standing wave with a faster one running along it, swelling and easing like the music
    const c = still ? 1.2 : t * 0.5 // pace: 1 is lively, 0.5 is calm
    const m0 = (many ? 4 : 2) + s.kind // more waves along the six strings on the home page
    const swell = (many ? 0.95 : 0.8) * (0.72 + 0.28 * Math.sin(c * 0.7 + s.seed))
    // several strings lie side by side, as on a guitar; a single one uses the whole height
    const middle = (h * (i + 0.5)) / strings.length
    const reach = many ? (h / strings.length) * 0.62 : h / 2 - 2
    let d = ""
    for (let k = 0; k <= n; k++) {
      const x = k / n
      let y = swell * Math.sin(Math.PI * x) ** 0.5 * (
        Math.sin(Math.PI * m0 * x) * Math.sin(c * (2.1 + s.kind * 0.27) + s.seed) +
        0.55 * Math.sin(Math.PI * (m0 + 3) * x - c * 0.9) * Math.sin(c * (3.3 + s.kind * 0.33) + s.seed * 2)
      )
      for (let m = 1; m <= MODES; m++) {
        const a = s.amp[m - 1]
        if (a) y += a * Math.sin(m * Math.PI * x) * Math.cos(age * (5 + m * 4.2)) * Math.exp(-age * (0.9 + m * 0.35)) * 0.6
      }
      y = Math.tanh(y) // rounds off the peaks so they stay inside
      d += `${k ? "L" : "M"}${(x * w).toFixed(1)} ${(middle + y * reach).toFixed(1)}`
    }
    s.path.setAttribute("d", d)
  })
}

export function attachStrings(root) {
  const items = []
  const add = (host, options) => host && items.push(makeString(host, options))
  add(root.querySelector("p.lead"), { lines: 6, className: "bundle" })
  add(root.querySelector(".cadenza"), { className: "solo" })
  root.querySelectorAll(".person-head, .three > .card").forEach((el) => add(el))
  root.querySelectorAll(".pillars-grid > .card, .paper-card, .card-grid:not(.three):not(.team-grid):not(.small):not(.pillars-grid) > .card")
    .forEach((el) => add(el, { className: "rule" }))

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const measure = () =>
    items.forEach((item) => {
      const r = item.svg.getBoundingClientRect()
      item.w = r.width
      item.h = r.height
      item.svg.setAttribute("viewBox", `0 0 ${r.width} ${r.height}`)
      draw(item, performance.now(), still)
    })
  const sizes = new ResizeObserver(measure)
  sizes.observe(root)

  // colours arrive as the reader moves down the page; a page too short to scroll shows them all
  const colour = () => {
    const room = document.documentElement.scrollHeight - window.innerHeight
    const p = room < 120 ? 1 : Math.min(1, window.scrollY / Math.min(room, 1800))
    document.documentElement.style.setProperty("--arrived", p.toFixed(3))
  }
  colour()
  window.addEventListener("scroll", colour, { passive: true })
  window.addEventListener("resize", colour)

  let frame = 0
  let last = null
  const seen = new IntersectionObserver((entries) =>
    entries.forEach((e) => {
      const item = items.find((i) => i.svg === e.target)
      if (item) item.visible = e.isIntersecting
    })
  )
  const move = (e) => {
    const now = performance.now()
    if (last && now - last.t < 120) {
      items.forEach((item) => {
        if (!item.visible) return
        const r = item.svg.getBoundingClientRect()
        const x = (e.clientX - r.left) / r.width
        if (x < 0 || x > 1) return
        item.strings.forEach((s, i) => {
          const y = r.top + (r.height * (i + 0.5)) / item.strings.length
          if ((last.y - y) * (e.clientY - y) <= 0 && last.y !== e.clientY) {
            const speed = Math.min(1, Math.abs(e.clientY - last.y) / 28 + 0.35)
            pluck(s, Math.max(0.05, Math.min(0.95, x)), Math.sign(e.clientY - last.y) * speed, now)
          }
        })
      })
    }
    last = { y: e.clientY, t: now }
  }
  if (!still) {
    items.forEach((i) => seen.observe(i.svg))
    window.addEventListener("pointermove", move, { passive: true })
    const tick = (now) => {
      items.forEach((i) => i.visible && draw(i, now, false))
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }

  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener("pointermove", move)
    window.removeEventListener("scroll", colour)
    window.removeEventListener("resize", colour)
    sizes.disconnect()
    seen.disconnect()
    items.forEach((i) => i.svg.remove())
  }
}
