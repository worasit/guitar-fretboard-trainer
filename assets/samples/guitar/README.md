# Guitar samples

The Player's clean electric guitar notes: `m40.m4a` (E2) to `m76.m4a` (E5), one per semitone, named by MIDI note number.

## Source

[FreePats](https://freepats.zenvoid.org/ElectricGuitar/clean-electric-guitar.html) **Electric Guitar FSBS (clean)**, version 2026-08-07: a Fender electric guitar sampled direct, then processed through an amplifier and effects rack for a clean sound.

- Archive: `EGuitarFSBS-clean-bridge-small-SFZ+WAV-20260807.7z` from the [GitHub release](https://github.com/freepats/electric-guitar-FSBS-clean/releases/tag/2026-08-07)
- SHA-256: `b3e8226ae8e879f86ffcac75bcedf061cff6cf87933d58dc9c890c6c4cd6ad73`

## Licence

[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) public domain dedication; the full text is in `LICENSE.txt`. No attribution is required — this note is kept for provenance.

## How these files were made

`scripts/render-samples.sh <extracted archive folder>` renders every note from the bank's own SFZ mapping: the region's sample resampled to pitch, trimmed to 2.5 s with a fade-out, 6 dB down so a three-note chord doesn't clip, encoded as 96 kbps mono AAC.
