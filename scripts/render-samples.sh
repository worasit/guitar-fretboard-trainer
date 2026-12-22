#!/usr/bin/env bash
# Renders the Player's guitar notes, one AAC file per semitone, from the CC0
# FreePats "Electric Guitar FSBS (clean)" bridge small SFZ+WAV bank:
#   https://github.com/freepats/electric-guitar-FSBS-clean/releases/tag/2026-08-07
#   EGuitarFSBS-clean-bridge-small-SFZ+WAV-20260807.7z
#   sha256 b3e8226ae8e879f86ffcac75bcedf061cff6cf87933d58dc9c890c6c4cd6ad73
#
# Each note follows the bank's own SFZ mapping: its region's sample, resampled
# to pitch (as a sampler would), trimmed to 2.5 s with a fade, 6 dB down so a
# three-note chord doesn't clip.
#
# Usage: scripts/render-samples.sh <extracted bank folder>   (needs ffmpeg)
set -euo pipefail

bank=${1:?usage: render-samples.sh <extracted bank folder>}
out="$(cd "$(dirname "$0")/.." && pwd)/assets/samples/guitar"
mkdir -p "$out"

# lokey hikey keycenter sample — copied from the bank's .sfz
regions=(
  "35 38 36 C2_s1_01"
  "39 42 41 F2_s1_01"
  "43 46 45 A2_s2_01"
  "47 49 48 C3_s2_02"
  "50 53 52 E3_s3_01"
  "54 56 55 G3_s4_01"
  "57 61 59 B3_s5_01"
  "62 65 64 E4_s6_01"
  "66 69 67 G4_s6_01"
  "70 72 71 B4_s6_01"
  "73 76 74 D5_s6_01"
)

# The notes the app plays: open low E (E2, MIDI 40) to E5 (MIDI 76).
for midi in $(seq 40 76); do
  for region in "${regions[@]}"; do
    read -r lo hi centre sample <<<"$region"
    if ((midi >= lo && midi <= hi)); then
      rate=$(awk -v s=$((midi - centre)) 'BEGIN { printf "%.4f", 44100 * 2 ^ (s / 12) }')
      ffmpeg -hide_banner -loglevel error -y -i "$bank/samples/bridge/small/$sample.wav" \
        -af "asetrate=$rate,aresample=44100,atrim=0:2.5,afade=t=out:st=1.8:d=0.7,volume=0.5" \
        -ac 1 -c:a aac -b:a 96k "$out/m$midi.m4a"
      break
    fi
  done
done
echo "Rendered $(ls "$out"/m*.m4a | wc -l | tr -d ' ') notes into $out"
