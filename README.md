# Routa

A mine puzzle for Android phones and browsers, in the spirit of the boulder-digging games of the 1990s. Dig through frozen ground, collect crystals, stay out from under falling rocks and reach the hatch. *Routa* is Finnish for ground frost.

<p>
  <img src="docs/home.png" width="190" alt="Title screen">
  <img src="docs/furnace.png" width="190" alt="Level 13, The furnace">
  <img src="docs/hell.png" width="190" alt="Level 16, Gates of hell">
  <img src="docs/map.png" width="190" alt="Map view of level 14">
</p>

- 16 levels in four worlds. The last four are meant to hurt, and level 13 is open from the start.
- Free touch stick or D-pad, rewind after a crash, full-level map, haptics and sound.
- English, Finnish, Swedish, German, Spanish and French.
- Works offline. No ads, no tracking, no network permission.
- All graphics are drawn in code and all sound is synthesized.

## Install

Download `Routa.apk` from Releases and open it on your phone (Android 8 or later). In a browser, open `dist/index.html` after building.

Keyboard: arrows or WASD to move, hold Space to reach, X for a bomb, M for the map, R to restart, P to pause.

## Build

```sh
python3 build.py              # dist/index.html, one self-contained file
bash android/build-apk.sh     # dist/Routa.apk, see the script for packages and signing
node tools/verify.js          # replays a stored solution for every level
node tools/check-lang.js      # checks that every translation is complete
```

| Path | What it holds |
| --- | --- |
| `src/sim.js` | Game rules and levels, with no drawing code |
| `src/game.js` | Rendering, input, sound and menus |
| `src/lang.js` | Translations |
| `tools/bot.js` | Solver that proves a level can be finished |
| `android/` | Small WebView app and Gradle-free build script |

Want to add a level or a language? See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Code is under the [MIT License](LICENSE). The Unbounded typeface is under the [SIL Open Font License](src/unbounded-OFL.txt).
