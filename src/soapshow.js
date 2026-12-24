// The piece of soap in the corner of the screen. Every trouble does something else to it: thin, hairy, cracked, chipped or squashed.
import { Spring, clamp, ease } from './look.js'

const FACE = 62 // pixels that always stay, so there's room for his face
const HAIRS = [[0.1, 9, -1], [0.72, 13, 1], [0.38, 11, 1], [0.92, 8, -1], [0.55, 14, -1], [0.24, 12, 1], [0.82, 10, 1]] // where along the soap, how long, and which way it curls
const LINT = [[0.3, 0.3], [0.64, 0.62], [0.86, 0.35], [0.47, 0.75]]
const CRACKS = [[0.42, 1], [0.74, 0.8], [0.12, 0.62], [0.92, 0.5]] // where, and how deep
const SHOWN = ['left', 'most', 'hungry', 'dirty', 'cold', 'bruised', 'loaded']
const round = (value) => Math.round(value * 10) / 10

// A piece of soap lying on the bottom of its dish. chip: how many pixels are missing from the top right corner.
function piece(width, height, floor, chip = 0) {
  const top = floor - height
  const r = Math.min(18, height / 2.1)
  const c = Math.min(chip, height * 0.7)
  const corner = c > 1.5
    ? `L${width - c} ${top}l${c * 0.16} ${c * 0.42} ${c * 0.36} ${-c * 0.04} ${c * 0.1} ${c * 0.4}L${width} ${top + c}`
    : `L${width - r} ${top}Q${width} ${top} ${width} ${top + r}`
  return `M${r} ${top}${corner}L${width} ${floor - r}Q${width} ${floor} ${width - r} ${floor}L${r} ${floor}Q0 ${floor} 0 ${floor - r}L0 ${top + r}Q0 ${top} ${r} ${top}Z`
}

const DRAWING = `
  <defs><clipPath id="soap-cut"><path class="cut"/></clipPath></defs>
  <path class="could"/><path class="then"/>
  <g class="whole"><path class="body"/>
    <g clip-path="url(#soap-cut)"><rect class="shade" x="-9" width="900" height="8"/><rect class="shine" x="-9" width="900" height="6"/><g class="frost">${CRACKS.map(() => '<path/>').join('')}</g></g>
    <g class="lint">${LINT.map(() => '<circle r="2.6"/>').join('')}</g><g class="hair">${HAIRS.map(() => '<path/>').join('')}</g>
    <g class="faces"></g>
    <g class="weight"><path d="M-15 0l5-19h20l5 19z"/><path class="ring" d="M-5-19a5.500 5.500 0 1 1 10 0"/><text y="-5">HMPF</text></g>
  </g>`

// root: the dish. faces: the element that holds all the faces he can make.
export function createSoapShow(root, calm) {
  const svg = root.querySelector('.bar')
  const faces = svg.querySelector('.faces')
  svg.innerHTML = DRAWING
  svg.querySelector('.faces').replaceWith(faces)
  const part = (name) => svg.querySelector(`.${name}`)
  const [cut, could, then, body, shade, shine, whole, weight] = ['cut', 'could', 'then', 'body', 'shade', 'shine', 'whole', 'weight'].map(part)
  const [cracks, lint, hair] = ['frost', 'lint', 'hair'].map((name) => [...part(name).children])
  const now = Object.fromEntries(SHOWN.map((name) => [name, name === 'left' || name === 'most' ? 1 : 0]))
  const jelly = new Spring(1, 260, 11) // it wobbles when something happens to it
  const drops = new Spring(0, 190, 13) // the weight comes down on it
  let [wide, high] = [236, 52]
  let drawn = ''
  let time = 0
  const measure = () => {
    if (!svg.clientWidth) return
    ;[wide, high] = [svg.clientWidth, svg.clientHeight]
  }
  new ResizeObserver(measure).observe(svg)
  const widthOf = (share) => FACE + (wide - FACE) * share

  return {
    now,
    // It's exactly like this, right away.
    set: (soap) => Object.assign(now, Object.fromEntries(SHOWN.map((name) => [name, soap[name]]))),
    // A bite of something: it grows part of the way to what it's going to be.
    grow(soap, part) {
      for (const name of SHOWN) now[name] += (soap[name] - now[name]) * part
      jelly.speed += 5
    },
    bump: (hard) => (jelly.speed -= hard),
    // soap: the real one, which this follows smoothly. holds: it waits for the next bite instead. preview: { left, most } after a snack he's thinking about, or null.
    update(dt, soap, { holds = false, preview = null } = {}) {
      time += dt
      if (!holds) for (const name of SHOWN) now[name] = ease(now[name], soap[name], name === 'loaded' ? 14 : 9, dt)
      drops.target = soap.loaded > 0.02 ? 1 : 0
      const fallen = drops.update(dt)
      const { left, most, hungry, dirty, cold, bruised, loaded } = now
      const squash = 1 - 0.36 * loaded
      const wobble = calm() ? 1 : clamp(jelly.update(dt), 0.7, 1.35)
      const height = high * (1 - 0.5 * hungry) * squash * wobble
      const width = (widthOf(left) + 7 * loaded) * (2 - wobble) ** 0.35
      const shiver = calm() || cold < 0.1 ? 0 : Math.sin(time * 55) * 1.6 * cold
      const chip = bruised > 0.03 ? 7 + 17 * bruised : 0
      const values = [width, height, chip, shiver, dirty, cold, fallen, loaded, widthOf(most), preview ? widthOf(preview.left) : 0, wide, high].map(round).join()
      if (values === drawn) return
      drawn = values
      const shape = piece(round(width), round(height), high, round(chip))
      cut.setAttribute('d', shape)
      body.setAttribute('d', shape)
      could.setAttribute('d', piece(round(widthOf(most)), high, high))
      then.setAttribute('d', preview ? piece(round(widthOf(preview.left)), round(height), high) : '')
      whole.setAttribute('transform', `translate(${round(shiver)} 0)`)
      const top = high - height
      shine.setAttribute('y', round(top))
      shade.setAttribute('y', high - 8)
      const room = Math.max(8, width - FACE + 2)
      CRACKS.forEach(([along, deep], i) => {
        const long = clamp(cold * 2.4 - i * 0.42) * height * deep
        const x = FACE - 6 + along * room
        cracks[i].setAttribute('d', long > 1 ? `M${round(x)} ${round(top - 1)}l${round(long * 0.16)} ${round(long * 0.3)} ${round(-long * 0.26)} ${round(long * 0.24)} ${round(long * 0.3)} ${round(long * 0.46)}` : '')
      })
      HAIRS.forEach(([along, long, way], i) => {
        const out = clamp(dirty * 8 - i)
        const [x, y] = [FACE - 10 + along * room, top + height * (0.12 + 0.5 * ((i * 0.37) % 1))]
        hair[i].setAttribute('d', out > 0.05 ? `M${round(x)} ${round(y)}c${round(way * 7 * out)} ${round(-long * 1.2 * out)} ${round(way * 15 * out)} ${round(-long * 0.1 * out)} ${round(way * 5 * out)} ${round(-long * 0.75 * out)}s${round(-way * 9 * out)} ${round(-long * 0.9 * out)} ${round(way * 9 * out)} ${round(-long * 0.95 * out)}` : '')
      })
      LINT.forEach(([along, down], i) => {
        lint[i].setAttribute('cx', round(FACE - 4 + along * room))
        lint[i].setAttribute('cy', round(top + height * down))
        lint[i].style.opacity = clamp(dirty * 5 - 1 - i)
      })
      // His face goes along with whatever happens to the rest of him.
      const tall = Math.min(1, height / 50)
      faces.setAttribute('transform', `translate(11 ${round(top + height * 0.5 - 15 * tall)}) scale(1 ${round(tall * 100) / 100})`)
      weight.style.display = fallen > 0.02 ? '' : 'none'
      weight.setAttribute('transform', `translate(${round(Math.min(width - 24, FACE + room * 0.42))} ${round(top + 1 - (1 - fallen) * 46)})`)
    },
  }
}
