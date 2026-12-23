// The belly-slide: how fast, how far, and when again. Plain numbers, no graphics.
export const SLIDE = { needs: 2, starts: 5.9, slows: 3.4, ends: 1.4, rests: 0.7 } // meters a second, and seconds

export function createSlide() {
  let speed = 0
  let rest = 0
  let low = 0
  const slide = {
    get on() { return speed > 0 },
    // How flat he lies, from 0 to 1.
    get low() { return low },
    // going: how fast he runs. You can't slide from a standstill, or again before you've got up.
    start(going) {
      if (speed || rest || going < SLIDE.needs) return false
      speed = SLIDE.starts
      return true
    },
    // Into something, or he let go.
    bump() {
      if (!speed) return
      speed = 0
      rest = SLIDE.rests
    },
    // How fast he slides now, in meters a second.
    update(dt) {
      if (speed) {
        speed -= SLIDE.slows * dt
        if (speed <= SLIDE.ends) slide.bump()
      } else rest = Math.max(0, rest - dt)
      const target = speed ? 1 : 0
      low = target + (low - target) * Math.exp(-(target ? 11 : 8) * dt)
      if (!target && low < 0.004) low = 0
      return speed
    },
  }
  return slide
}
