// What a chest and a safe have in common: a lamp for every solved problem, and somebody inside who gets out one day.
import * as THREE from 'three'
import { clamp, smooth } from './look.js'

export const FLIES = 0.75 // seconds from in there to Clean's pocket

// body: the chest. treasure: who's in it. bulbs: its lamps, and what color they are without and with light.
export function createKeeper(body, treasure, bulbs, [dim, bright]) {
  let open = 0
  let opened = false
  let there = true // whether she's still in there
  let lit = 0
  let flight = null // { from, to, time, then } on the way to his pocket
  const spot = new THREE.Vector3()
  const colors = [new THREE.Color(dim), new THREE.Color(bright)]

  return {
    get opened() { return opened },
    // Whether there's anybody to see.
    get full() { return there || Boolean(flight) },
    get waiting() { return opened && there && open > 0.9 },
    // How many lamps are on. Says whether that's news.
    light(many) {
      if (many === lit) return false
      const news = many > lit
      lit = many
      bulbs.forEach(({ material }, i) => material.color.copy(colors[i < lit ? 1 : 0]))
      return news
    },
    // isOpen: wide open. full: with her still in it.
    set(isOpen, full) {
      opened = isOpen
      open = isOpen && full ? 1 : 0
      there = full
      flight = null
    },
    unlock: () => (opened = true),
    // She flies off to wherever that is.
    release(to, then) {
      flight = { from: treasure.getWorldPosition(new THREE.Vector3()), to, time: 0, then }
      there = false
    },
    // How far open it is by now, from 0 to 1. shuts, opens: how fast it does that.
    swings(dt, shuts, opens) {
      return (open += clamp((opened && this.full ? 1 : 0) - open, -dt * shuts, dt * opens))
    },
    // A bit further, if she's on her way. Says whether she was.
    flies(dt, t, { calm, particles }) {
      if (!flight) return false
      flight.time += dt
      const k = clamp(flight.time / FLIES)
      spot.lerpVectors(flight.from, flight.to(), smooth(0, 1, k))
      spot.y += Math.sin(k * Math.PI) * 0.3
      treasure.position.copy(body.worldToLocal(spot))
      treasure.rotation.set(0, t * (calm ? 1 : 9), 0)
      treasure.scale.setScalar(1 - 0.6 * k * k)
      particles.stars(flight.from.clone().lerp(flight.to(), k), 2, 0.12)
      if (k === 1) {
        const { then } = flight
        flight = null
        then()
      }
      return true
    },
    // out: how far she has come out, from 0 to 1. All the way out, she sparkles.
    sparkles(dt, out, particles) {
      if (there && out === 1 && Math.random() < dt * 5) particles.stars(treasure.getWorldPosition(spot), 1, 0.26)
    },
  }
}
