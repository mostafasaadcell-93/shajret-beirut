# شجرة بيروت

The 2026 Christmas tree of Martyrs' Square, Beirut, rebuilt in real-time 3D the way it stood before it was burned on 23 December 2026. One page, with a light-up intro.

## Run it

It is a static site with no build step. The page uses ES modules, so open it through a local server rather than by double-clicking the file:

```
npx serve .
```

On Vercel, import the repo, choose the "Other" preset and leave the build command empty.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Text, buttons and styles |
| `main.js` | Camera, intro timing, lights, ground reflection, screen fitting, quality control |
| `tree.js` | The tree: garland, facades, gates, light strings, star |
| `square.js` | Mosque, cathedral, buildings, flag, market huts, palms, sky |
| `util.js` | Shared helpers |
| `three.js` | three.js 0.170, bundled and minified |
| `fonts/` | El Messiri and Alexandria |

The front is modelled from news photos taken before the fire. The back of the tree and the buildings further away are approximate.

three.js is MIT licensed. The fonts use the SIL Open Font License.
