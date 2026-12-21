# PROTOTYPE — fretboard layout (throwaway)

Lives only on branch `prototype/fretboard-layout`. Never merge to `main`.

**Question:** How does a 22/24-fret neck work on an iPhone during practice? Specifically: orientation, how much of the neck is visible, tap-target size for Find-on-string by Tap, and whether the highlighted Position, found Positions, correct-answer reveal and heatmap Strength colours read well together.

## Run

```sh
python3 -m http.server 8080 -d prototypes/fretboard-layout
```

- **iPhone (the real test):** open `http://<your-mac>.local:8080/?variant=A` in Safari, put the phone on the music stand and hold the guitar. Turn rotation lock off.
- **Anywhere (private hosted copy):** https://claude.ai/artifact/La6nYf8wRhcVmHX3xEtoXh. Add `#A`, `#B`, `#C` or `#D` to the link to open a specific variant. It's rebuilt from this file with the `<html>/<head>` wrapper removed.
- **Mac:** open `http://localhost:8080/?variant=A`. It draws an iPhone 15/16-sized frame where 1px = 1pt, with simulated safe areas.

Use `‹ ›` or the ← → keys to switch variants. ⚙ opens the controls (Drill, Guitar Profile, Stage, heatmap overlay, fret spacing, string order) and a live state dump. The chip on the bar shows the smallest fret cell in pt, red when it's under 44pt. "Demo: all layers at once" paints the highlight, found, wrong, reveal and heatmap layers together.

| Key | Variant | Bet |
|---|---|---|
| A | Landscape · whole neck | See everything at once; tap targets shrink as fret count grows |
| B | Landscape · Stage window + minimap | Zoom to the Stage's fret range; context comes from a minimap |
| C | Portrait · vertical neck | Chord-diagram orientation; the Stage range fills the screen and you scroll to reach the rest |
| D | Portrait · overview + lens | Read-only overview strip; you answer on a big lens (one string for Find, a 5-fret zoom for Name) |

## Verdict

**Accepted (2026-12-21): a hybrid.** No single variant won. The evidence is in `docs/research/fretboard-layout.md` on `main`.

| Screen | Layout | Source variant |
|---|---|---|
| Find-on-string, Play (default) | Portrait screen showing only the Prompt; you answer on the guitar | none: no fretboard needed |
| Find-on-string, Silent Mode (Tap) | Landscape; only the Stage's frets plus a minimap; only the named string tappable, that row ≥ 44 pt | **B** |
| Wrong-answer reveal | Horizontal neck showing the Stage's frets, with the correct Position(s) marked | B/A geometry |
| Name-this-fret | Overview strip, a zoom on a contiguous run of frets, 12 note buttons | **D** (Name view only) |
| Heatmap | Whole neck, horizontal, read-only; colour-blind-safe single colour scale | **A** |

Rejected:
- **C** (vertical neck): axes swapped relative to the guitar you hold.
- **D's Find lens**: wraps one string onto two rows, so fret 7 sits under fret 0, which teaches a layout the guitar doesn't have.

Rules for every screen:
- One horizontal orientation, nut on the left.
- String order is a setting; high E on top (tab style) by default.
- The open string gets a full-size cell.
- Red and green are only for right and wrong answers.

Correction to the prototype's chip: Apple's guidelines give 44×44 pt as the default control size and 28×28 pt as the minimum. A's 29–31 pt cells clear the minimum but fall short of the default.

Open (confidence medium): vertical vs horizontal and tab vs player's view have no direct study behind them. On-device B-vs-C and tab-vs-player tests are proposed as tickets.
