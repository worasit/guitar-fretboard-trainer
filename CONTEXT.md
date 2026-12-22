# Fretboard Trainer

A daily practice tool that builds a guitarist's fretboard knowledge and connects their ear to the fretboard, using their real guitar as the input.

## Language

### Instrument

**Guitar Profile**:
A description of one physical guitar: tuning, string count, fret count, handedness and inlay positions.
_Avoid_: Instrument, guitar settings

**Position**:
One playable spot on the fretboard, identified by a string and a fret number.
_Avoid_: Fret (when meaning the spot), note, location

### Theory

**Degree**:
A note's role relative to the tonic of the current key, numbered against the major scale with ♭/♯ for alterations (in A minor, C is ♭3).
_Avoid_: Scale step, solfège syllable, interval (when meaning relative to the tonic)

**Key Quality**:
Whether the current key is major or minor; together with a Degree it identifies an Ear Track Item.
_Avoid_: Mode (until modes are introduced), scale type

**Interval**:
The distance between any two notes, independent of key (a minor 3rd above D is F).
_Avoid_: Degree (when no key is involved), step

### Learning

**Track**:
One of the two parallel learning paths: the Fretboard Track (Levels 1–6) or the Ear Track (Levels 7A–7C).
_Avoid_: Path, course, mode

**Level**:
A named step of a Track's curriculum (e.g. Level 1 Notes, Level 7A Degrees). A Level is Cleared when its final Stage is Cleared.
_Avoid_: Lesson, module, unit

**Stage**:
An ordered step within a Level with its own content and its own mastery gate; once it is Cleared, the next Stage is Unlocked. Mastery belongs to the guitarist, not to a Guitar Profile.
_Avoid_: Sub-level, tier, step, phase

**Mastery**:
The live state of a Stage while at least 90% of its Items are correct on recent Attempts and the median response time is under the threshold (2 seconds by default, tunable per Drill and Input Method). An Item counts only once it has a correct Attempt on a later day than its first Attempt. Mastery can be lost again; what it earns cannot.
_Avoid_: Completion, passing, done

**Cleared**:
A Stage is Cleared the first time it reaches Mastery while Unlocked; it stays Cleared even if that Mastery is later lost. Like Mastery, it belongs to the guitarist, so it holds on every Guitar Profile.
_Avoid_: Completed, finished, mastered (when meaning the permanent milestone)

**Unlock**:
The opening of a Stage to Sessions: each Track's first Stage is always Unlocked, and every other Stage is Unlocked once the Stage before it on the same Track is Cleared (a Level's first Stage follows the previous Level's final Stage). The two Tracks never wait for each other. A Stage that reached Mastery before its Unlock is Cleared the moment it is Unlocked, so Unlocks can follow one another at once.
_Avoid_: Progress, current stage (when meaning what has been opened)

**Direction**:
Which way a fretboard fact is recalled: **Name** (see a Position, say its note) or **Find** (know a note, put a finger on its Position).
_Avoid_: Recognition/recall (as product terms), drill type

**Item**:
The smallest unit of knowledge that is scheduled and judged for mastery. On the Fretboard Track an Item is a Position × Direction; on the Ear Track an Item is a Degree × Key Quality (e.g. "♭3 in major").
_Avoid_: Card, fact, question

**Attempt**:
One answer to one Item, with its correctness, response time and input method. Attempts from both Sessions and Free Practice count toward Mastery.
_Avoid_: Answer (as a stored record), try, response

**Strength**:
How well the guitarist currently knows one Item, from recent accuracy and response time; it drives scheduling, not Mastery.
_Avoid_: Score, level, XP

### Practice

**Drill**:
A kind of exercise with its own Prompt style and judging rule: Name-this-fret, Find-on-string, or Degree.
_Avoid_: Exercise, game, quiz

**Find-on-string**:
The Drill that asks for one note on one named string, testing a single Position × Find Item.
_Avoid_: Find all X, find-the-note

**Prompt**:
One concrete question for one Item, shown or played to the guitarist.
_Avoid_: Question, challenge, card

**Session**:
A roughly 10-minute practice the app builds from the guitarist's weakest and most overdue Items in every Unlocked Stage, mixing both Tracks.
_Avoid_: Daily session, lesson, workout

**Free Practice**:
Practice the guitarist configures (Drill, strings, fret range); not a kind of Session.
_Avoid_: Custom session, sandbox, practice mode

**Cadence**:
The I–IV–V–I chord sequence played before an Ear Track Prompt to establish the key.
_Avoid_: Intro, context chords

### Input

**Input Method**:
How an Attempt was answered: **Play** (the guitar, heard through a mic or audio interface) or **Tap** (on screen).
_Avoid_: Input mode, answer type

**Silent Mode**:
A setting that makes every Prompt use the Tap Input Method.
_Avoid_: Quiet mode, offline mode

**Signal Check**:
The screen that confirms the app hears the guitar clearly before practice.
_Avoid_: Tuner, calibration screen, audio test
