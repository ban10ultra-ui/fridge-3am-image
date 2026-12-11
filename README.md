# One Image: The Fridge at 3 A.M. — The Pickles' Poker Night

![make.fun bounty](https://make.fun/badge/u-nenkmaulana98-ops-one-image-the-fridge-at-3-a-m-fff7da1d.svg)
![rank](https://make.fun/badge/ban10ultra-ui/fridge-3am-image/rank.svg)
![reward](https://make.fun/badge/ban10ultra-ui/fridge-3am-image/reward.svg)

Entry for the make.fun FREE bounty **"One Image: The Fridge at 3 A.M."**
(slug `u-nenkmaulana98-ops-one-image-the-fridge-at-3-a-m-fff7da1d`).

## The image

Inside the fridge at 3 a.m. (the wall clock says so), the food is living its
secret night life:

- **Middle shelf:** a poker game under a hanging green lamp. A smug egg in
  sunglasses is winning big, a cheerful pickle jar holds its cards, a cheese
  wedge is losing and sweating, and a ketchup bottle deals.
- **Top shelf:** the milk stands guard with crossed arms and a flashlight,
  catching a jam jar with its hands up, while the yogurt sleeps through it all.
- **Bottom shelf:** the cake — one slice clearly missing, crumbs trailing to
  an icing-smeared fork — wears an innocent halo and pretends it was never
  touched, while the leftover container points in shock.

## How it works

`main.ts` (Node 22, standard library only — no dependencies, no downloaded
assets) draws the whole scene with pixel/rect/ellipse/polygon primitives on a
2× supersampled canvas, box-downsamples it to 1024×1024, and encodes the PNG
by hand (zlib deflate + manual PNG chunks with CRC32). The output is fully
deterministic: two runs produce byte-identical files.

It writes the image to `/output/entry.png` (falling back to
`output/entry.png` when `/output` is not writable).

## Gate

- PNG, 1024×1024 pixels, 252,923 bytes (≤ 1 MiB cap)
- Run: `node main.ts`
