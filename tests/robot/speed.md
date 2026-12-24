# What every place costs

Measured with `node tests/robot/speed.mjs` on the owner's Mac, 1280 x 720, looking all the way around. Run it with nothing else going on.

## 2026-12-24, before the new look (ticket 46)

| Place | Drawn | Triangles | ms per frame |
|---|---|---|---|
| town | 202 | 568,132 | 5.13 |
| room | 431 | 239,390 | 4.73 |
| family | 256 | 305,556 | 4.63 |
| germaphobe | 395 | 234,216 | 3.53 |
| shop | 319 | 452,986 | 2.73 |
| floorunder | 185 | 303,346 | 2.55 |
| aquarium | 453 | 482,112 | 3.18 |
| septic | 304 | 393,260 | 3.78 |
| slasher | 243 | 417,080 | 2.80 |
| treehouse | 237 | 432,468 | 3.42 |

## The town with one street in the new look

| Place | Drawn | Triangles | ms per frame |
|---|---|---|---|
| town | 215 | 474,738 | 4.77 |

Measured right before that, the old town took 5.25 ms with 559,824 triangles.

## With Smidge along (ticket 53)

| Place | Drawn | Triangles | ms per frame |
|---|---|---|---|
| town | 217 | 476,038 | 4.77 |
| room | 431 | 239,958 | 3.38 |
| germaphobe | 395 | 234,620 | 3.57 |
| family | 265 | 308,114 | 3.13 |
| septic | 310 | 395,152 | 3.40 |
| aquarium | 456 | 485,130 | 3.25 |

## With falling and flopping (ticket 54)

The town took 4.8 ms, measured four times, and the version before all of this took 4.9 right after that. Lying limp costs 0.1 ms per frame. The first flop, with loading the physics, had no frame longer than 23 ms.

## With the first minutes (ticket 55)

The town took 4.6 ms and the room 3.3 to 4.3. The version before all of this, measured right after that: 4.7 and 4.4. A new game also starts without building the film first.

## With settings (ticket 51, without quality)

Town 4.6 ms, room 3.4 to 5.6, germaphobe 3.1, family 3.2: the same as before. With the patterns on dirt switched on: room 3.1 to 3.4, germaphobe 3.0 to 3.6, family 3.0, so they cost nothing you can measure.
