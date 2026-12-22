# Unlocks ratchet on a stored Cleared record; Mastery stays live

Mastery is still derived from stored Attempts and can be lost, but what it earns is permanent: the first time a Stage reaches Mastery while Unlocked, we store that the Stage is Cleared, with its time, and never take it back. Unlocks, the frets the Ear Track may ask you to play, the once-ever Stage news, Level Cleared and Hero are all derived from Cleared records alone. We chose this over deriving progress live from Attempts (as ADR 0002 does for Mastery) because a single missed Item in Free Practice, a new Guitar Profile with extra strings, or a retuned Mastery rule would otherwise push the guitarist back a Stage, which punishes exactly the review we want. The price is that Cleared is the one piece of progress that is not recomputed from Attempts: retuning the Mastery rules changes what clears next, never what is already Cleared.

## Consequences

- Cleared is keyed by Track, Level and Stage, not by Guitar Profile: it belongs to the guitarist.
- Unlocks go in order. Mastery on a Stage that is not yet Unlocked is recorded only when the Stage is Unlocked, so one Attempt can clear several Stages in turn.
- Sessions schedule from every Unlocked Stage, so Cleared Stages keep being reviewed by the due-first rule. Each Prompt carries its own Stage, which sets the frets it is shown and judged on.
- Stores that predate Cleared are seeded from Mastery as it stands when the Track's engine (Practice Engine or Degree Engine) first starts on them, dated then, rather than by replaying history. The migration only creates the table: Mastery depends on the Guitar Profile, which SQL cannot see, and each engine seeds before it records any Attempt, so the result is the same.
