# PROTOTYPE: visual direction (throwaway)

Lives only on branch `prototype/visual-direction`. Never merge to `main`.

**Question:** What should the app look like? Fifteen themes (A to C first round, D to M second, N and O boutique builds) across Home, Name-this-fret and 7A Degrees.

**Fixed:** the Name-this-fret layout in `docs/SPEC.md` §5, and red/green for answer feedback only.
**Free:** §5 sets no layout for Home or 7A, so their structure differs per theme.

## Run

```sh
python3 -m http.server 8080 -d prototypes/visual-direction
```

- **Mac:** `http://localhost:8080/?variant=A` (add `&screen=name` or `&screen=degree`, and `&fb=right` or `&fb=wrong` to open with feedback held).
- **iPhone, same Wi-Fi:** `http://<your-mac>.local:8080/?variant=A`

- **Private hosted copy:** https://claude.ai/artifact/SntxeBkUuqzQKh9U2Q9rEb (add `#A` to `#O`)

Use `‹ ›` or the ← → keys to switch themes, or tap the theme name for a picker.

| Key | Theme | Bet | iOS font |
|---|---|---|---|
| A | Pickguard | The app looks like the guitar: sonic blue, maple neck, knobs for Track progress, three pickups for three Degrees | Futura |
| B | Side dots | Practice in the dark: the neck recedes and only strings and glowing dots remain; Home progress is a map of Positions | Avenir Next Condensed |
| C | Gig poster | One yellow, one ink, wood type: huge targets you can read from a music stand | Superclarendon |
| D | Tweed amp | A combo amp: control panel on top, Drills on the grille cloth | Copperplate |
| E | Tab notebook | Ruled paper and one ballpoint: Drills as a checklist | Bradley Hand |
| F | Transit map | Tracks are lines and Levels are stations, so Home shows the whole curriculum; one colour per string | Helvetica Neue |
| G | Desk calculator | Quiet grey tool with round keys; one speaker hole per Item | Helvetica Neue |
| H | Eighties shred | Loud violet, cyan and yellow, everything slanted | Futura Condensed ExtraBold |
| I | Blueprint | Luthier's drawing; Degree bar lengths match sounding string length | DIN Alternate |
| J | Jazz sleeve | Orange flood and type cropped by the edge | Helvetica Neue Condensed Black |
| K | Pearl inlay | Ebony and gold; you press mother-of-pearl blocks | Bodoni 72 |
| L | Plain iOS | The control: system font, native lists, answers in thumb reach | System |
| M | Pedalboard | Each Drill is a stompbox in its own colour | Arial Rounded MT Bold |
| N | Boutique acoustic | A handmade acoustic: spruce top, ebony, gold, abalone rosette. Progress sits on the maker's label; 7A prompts come out of the soundhole | Cochin |
| O | Boutique electric | A private-stock electric: flamed maple burst, ebony, pearl dots; Degrees are gold pickup covers | Cochin |

N and O draw their woods in the page (`woods()` in `index.html`). In the app they would be shipped as images.

## Known fakes

- All progress is invented, including A's Ear Track knob and B's lit Positions. The app shows no Ear Track progress figure today.
- F's station list comes from the curriculum in `docs/SPEC.md`; today's Home shows only current Stages.
- The sound is a synth stand-in, not the guitar samples.
- Find on string and the Cleared banner are not drawn.

## Verdict

**2026-12-22:** keep all 15 themes and let the guitarist switch between them in the app.

- Default: N (Boutique acoustic).
- A theme is a look and a layout: each has its own Home and 7A, as here. Behaviour is shared. Name-this-fret keeps one layout.
- N, B and L are built first; the other 12 follow in batches.
