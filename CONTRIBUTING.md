# Working on the arcade

Install Node.js 22.6 or newer with npm. From a fresh checkout, run `npm ci` once.

| Command | Result |
| --- | --- |
| `npm start` | Builds the collection and serves it at [127.0.0.1:4173](http://127.0.0.1:4173/). Set `PORT` to choose another port. |
| `npm run build` | Writes the gallery, screenshots and twelve single-file games to `dist/`. Run it again after editing a game, then refresh. |
| `npm test` | Rebuilds, runs the game simulations and checks the gallery, local server and links. |

Games run directly in a WebGL browser without a backend, accounts or API keys. Copy a single game’s HTML file to play offline. For reliable local saves, use the same browser and web address each time. File URLs, separate sites and the Alt Games Portal player can use different storage. Private browsing or clearing site data can remove saves.

## Find your way around

- Start with the [game rules](AGENTS.md), [design lessons](LEARNINGS.md) and [controller layouts](CONTROLLERS.md). The [shared module](games/shared/gamepad.js) powers menu navigation and gameplay in six titles. After changes, sync its standalone copy in Tiny World and run the tests.
- Each title folder in [games](games/) has a quick guide and tests. The game modules are under `game/`, or `src/` for Abysslight and Emberwild.
- [catalog.mjs](tools/catalog.mjs) sets the arcade order, labels and image descriptions. [gallery.html](tools/gallery.html) and [gallery.css](tools/gallery.css) define the launcher.
- [bundle.mjs](tools/bundle.mjs) packages scripts, models, styles, audio and license notices. [build.mjs](tools/build.mjs) writes the static site. The `gh-pages` branch contains the published output.
- For a single simulation suite, build first and run a command such as `node --test games/stormback/tests/motion.test.mjs`.

## Editing models

The exported meshes are checked in, so a normal build only needs Node. To edit a scene, open its `.blend` file in Blender. To regenerate a model from the Python source, use Python 3.13 with Blender’s `bpy` 5.2 module and NumPy. Run each script as a separate process from its own folder. Save hand edits first because the generators rewrite their scenes and runtime meshes.

| Workshop | Generator scripts |
| --- | --- |
| [Stormback](games/stormback/art/) | `skipper.py`, `guardian.py`, `archipelago.py`, `daystar.py`, `regalia.py` |
| [Abysslight](games/abysslight/art/) | `make.py` |
| [Voltbreak](games/voltbreak/art/) | `city.py`, `civic.py`, `courier.py`, `roofs.py` |
| [Orbit Blitz](games/orbit-blitz/art/) | `studio.py` |
| [Ironbloom](games/ironbloom/art/) | `forge.py`, `basin.py` |
| [Emberwild](games/emberwild/art/) | `grow.py` |
| [Tiny World](games/tiny-world/art/moss/) | `build.py` creates Moss. `repack.py --write` exports edits to the rig. |

## Before opening a pull request

Run the tests, try your change with both touch and keyboard, and check that existing saves still load. For a visual change, include a screenshot and the viewport size. Keep new media credits with the game and update [CREDITS.md](CREDITS.md).
