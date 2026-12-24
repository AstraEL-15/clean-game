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
