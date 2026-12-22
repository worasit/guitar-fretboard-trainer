# Fretboard Trainer — Product Spec

> Status: agreed (2026-12-21). Source of truth for scope and rules. Vocabulary: `CONTEXT.md`. Changes go through a PR that edits this file.

A mobile app that takes a guitarist from zero to pro-level fretboard fluency — with **ear → fretboard** (Level 7) as the primary goal.

## 1. Product

- **Personal-first, local-first.** No accounts, no backend, no analytics. Progress lives on the device.
- Code stays clean enough to grow into a product later (sync, payments, Android) without rewrites.
- **"Hero" = all 7 levels Cleared**, with Level 7 as the crucial target.

## 2. Curriculum — two parallel tracks

| Track | Levels |
|---|---|
| **Fretboard** | 1 Notes → 2 Octaves → 3 Intervals → 4 Triads & inversions → 5 7th arpeggios / chord tones → 6 Scales & modes across the neck |
| **Ear** | 7A Degrees (single notes) → 7B Melodies → 7C Progressions |

- **Sessions:** ~10 minutes, **50/50 fretboard/ear** by default (configurable).
- **Cross-track gating:** an ear drill only asks you to *play* in fret ranges of Fretboard Stages already Cleared; otherwise you answer by tapping a degree button.
- **Ear training is functional by default:** each drill first establishes a key (I–IV–V–I cadence or drone), and answers are heard as scale degrees.
  - **7A** — single note → play it (degree revealed, e.g. "♭7 in G"). Stages: 1 degrees 1‑3‑5 → 2 all diatonic → 3 chromatic → 4 exact octave.
  - **7B** — 2–8 note melody in key → play it back. Diatonic first, chromatic later; length adapts.
  - **7C** — progression → name it (Roman numerals + qualities); the voicing is then shown on the fretboard.
  - **Absolute mode** (no reference) — optional challenge, never blocks progression.

## 3. Learning model

- **Adaptive mastery** with spaced repetition per *item* (e.g. "F♯ on string 3", "hear ♭7 in major").
- Item Strength uses **accuracy + response time**. In v0.1, Tap and Play Attempts are weighted equally. Every Attempt records its Input Method, so weighting can be added later.
- **A Stage reaches Mastery** when ≥ **90%** of its items are correct on recent attempts **and** median response is **< 2 s** (default; tunable **per Drill × Input Method**, since playing a note takes longer than tapping one).
- **Spaced gate:** an Item counts toward Mastery only after it has a correct Attempt on a later calendar day than its first Attempt. One massed session can't earn Mastery.
- **Free Practice** mode with filters (strings, fret range, level).
- **Heatmap** of weak spots on the fretboard. It uses a colour-blind-safe sequential palette, not red→green, with a legend. Red and green are reserved for right/wrong answer feedback.
- On a wrong answer: show the correct position(s) and replay the prompt.

## 4. Instrument

- Standard tuning (E2 A2 D3 G3 B3 E4), 6 strings, right-handed.
- The fretboard is **data** (`tuning`, `fretCount`, `handedness`, `inlays`) so alternate tunings/left-handed can be added later without rewrites.
- **Guitar Profiles:**

  | Profile | Frets | Scale | Inlay dots |
  |---|---|---|---|
  | Fender American Ultra II Stratocaster | 22 | 25.5" straight | 3 5 7 9 12(double) 15 17 19 21 |
  | Strandberg Boden Essential 6 | 24 | 25.5" straight | 3 5 7 9 12(double) 15 17 19 21 24 |

- Each Fretboard Level has Stage 1 (frets **0–12**) and Stage 2 (upper neck to the active profile’s fret count).
- **Note spelling:** L1–L2 accept either enharmonic (F♯ = G♭). From L3 on, spelling is context-aware (♭3 of C is E♭, not D♯).

## 5. Input & judging

- **Hybrid input, mic by default.** Silent mode lets you tap the on-screen fretboard instead.
- Audio sources: **phone mic** and **USB/Lightning audio interface** (optimized for direct input). Practice clean — no effects.
- **Signal Check** screen: input level meter, live note readout, open low-E calibration. Noise gate + confidence threshold.
- Pitch detection is **monophonic** (YIN / McLeod). Chord *detection* is out of scope (roadmap, experimental).

| Drill | Rule |
|---|---|
| L1 Find-on-string | **Guided**: one string per Prompt (strings are interleaved within a Session, not drilled in blocks); played pitch must match that string's note in the **exact octave** |
| L1 "Name this fret" | Tap the note name; playing is optional |
| 7A Degrees | Any octave (Stages 1–3); exact octave in Stage 4 |
| Pitch tolerance | ±40 cents; "tune up" hint if consistently > 20 cents off |
| Response timer | Stops at first **stable pitch**: held ≥ 80 ms, confidence ≥ 0.9 |

### Fretboard display

Decided by the layout prototype (branch `prototype/fretboard-layout`); evidence in `docs/research/fretboard-layout.md`.

- **One orientation everywhere:** a horizontal neck with the nut on the left. Never vertical.
- **String order** is one app-wide setting. The default is high E on top (tab style); low E on top (player's view) is the alternative.
- The open string (fret 0) gets a full-size cell.

| Screen | Layout |
|---|---|
| Find-on-string, Play (default) | Portrait. Shows only the Prompt (string and note) and a listening indicator; no answer fretboard. |
| Find-on-string, Tap (Silent Mode) | Landscape. Only the Stage's fret range, plus a whole-neck minimap. Only the named string is tappable, and its row is ≥ 44 pt tall. |
| Wrong-answer reveal | A horizontal neck showing the Stage's fret range, with the correct Position(s) marked. |
| Name-this-fret | Portrait. A read-only whole-neck strip, a zoom on a contiguous run of frets around the highlighted Position, and 12 note buttons. |
| Heatmap | The whole neck (frets 0 to the profile's fret count), horizontal and read-only, using the Heatmap palette from §3. |

## 6. Tech

- **Expo + TypeScript**, development build (not Expo Go), **iOS first**.
- **Native Swift pitch module** (Expo Modules API + AVAudioEngine). Interface: `start()`, `stop()`, `onPitch({ hz, midi, cents, confidence })`. Analysis stays on the native side; only pitch events cross to JS.
- **Playback:** sampled **clean electric guitar**. Only samples whose license allows redistribution (CC0 / CC-BY) — the repo is public.
- **Storage:** SQLite on the device.
- **Theory engine** (pitch ↔ note ↔ interval ↔ degree, spelling) is pure TypeScript, unit-tested with Jest, separate from UI and audio.

## 7. v0.1 MVP scope

**In:**
- Swift pitch module (mic + interface) and Signal Check screen
- Guitar Profiles (Strat 22 / Boden 24)
- Level 1 Notes — Name-this-fret and Find-on-string; Stage 1 frets 0–12, then Stage 2 upper neck
- 7A Degrees Stage 1 — major-key Cadence, degrees 1‑3‑5, any octave
- Adaptive scheduler (accuracy + time, 90% / < 2 s mastery)
- Session (~10 min, 50/50 mix)
- Fretboard heatmap
- SQLite persistence
- Sampled clean-guitar playback + cadence

**Deferred:** Levels 2–6, 7B, 7C, absolute mode, rich Free Practice, streaks/stats history/reminders, alternate tunings, left-handed, Android, cloud sync/accounts, chord detection, improvising over changes.
