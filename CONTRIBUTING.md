# Contributing

## Add a language

1. In `src/lang.js`, copy the `en` block and rename its key to the two-letter language code.
2. Translate the values. Keep the order of the arrays and the `{t}` and `{p}` placeholders.
3. Run `node tools/check-lang.js`.

The game picks the language from the phone and lets the player change it.

## Add a level

A level in `src/sim.js` is a size, a random seed, densities for rock and crystals, the number of crystals needed, and rooms stamped on top:

```js
{n:'Name', world:3, w:24, h:20, seed:141, rock:.17, gem:.06, need:40,
 put:[[2,2,'@'], [21,17,'E'], [4,4,'     | *%* |s    ']]}
```

Rows are separated by `|`. `?` leaves a tile as it is.

| Char | Tile | Char | Tile |
| --- | --- | --- | --- |
| space | empty | `.` | soil |
| `o` | rock | `*` | crystal |
| `#` | steel | `%` | ice wall |
| `@` | player | `E` | hatch |
| `!` | bomb | `b` | barrel |
| `c` | crate | `T` | panel |
| `> < ^ v +` | gates | `s` / `k` | saw / spark |

1. Add the level at the end of `LEVELS`, and its name and hint to every language in `src/lang.js`.
2. Run `node tools/bot.js 16 25`, where 16 is the index of the new level counting from 0. The solver saves its solution to `tools/solutions.json`. If it fails, the level may be blocked or just hard for the solver.
3. Run `node tools/verify.js`, then `python3 build.py`, and play it.

Changing the rules or an existing level can break stored solutions. Run the solver again for the levels that `verify.js` reports.

## Release

Push a tag such as `v1.2` after raising `versionCode` in `android/AndroidManifest.xml`. For installable updates, set the repository secrets `ROUTA_KEYSTORE_B64` (`base64 -w0 routa.jks`) and `ROUTA_STOREPASS`, and the repository variable `ROUTA_SIGNED` to `true`. Without that variable a tag builds the APK but makes no release. Never commit the keystore.
