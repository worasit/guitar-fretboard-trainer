# Research: fretboard layout and interaction for learning

> Status: research note, 2026-12-21. Input to the layout decision that the throwaway prototype on `prototype/fretboard-layout` (`prototypes/fretboard-layout/index.html`) explored. Vocabulary follows `CONTEXT.md` and `docs/SPEC.md`.
>
> **How the evidence was gathered.** App facts come from App Store listings (fetched 2026-12-21) and from the listings' own screenshots, which were downloaded and inspected. Each claim says whether it comes from the **listing text** ("text"), a **listing screenshot** ("screenshot"), or a **user review on the listing** ("review"). Screenshots are marketing images. They show one screen at one moment and may be out of date. Nothing here comes from running the apps, so on-device behaviour is **unverified** unless a listing states it. Learning-science claims cite peer-reviewed papers by DOI or PubMed, or a named pedagogue's own material.

---

## TL;DR

- **Find-on-string:** answer by **Play**. Find is a motor task done on the real guitar, so the screen layout hardly matters while answering, and the screen only needs the Prompt. Use a fretboard for the **reveal** and for **Silent Mode**. For both, use a **horizontal neck in landscape that shows only the Stage range** (Layout B). Only the target string should be tappable. Don't use the split-string lens.
- **Name-this-fret:** answer with **12 note buttons**, with the Position shown on a **horizontal** neck that keeps the nut and inlay landmarks. This is Layout D's approach, but keep the zoom as a true horizontal window.
- **Heatmap:** **whole neck, horizontal, read-only** (Layout A geometry, where the small cells don't matter because nothing is tapped). Use a **single-hue or colour-vision-deficiency-safe sequential palette**, not red→green. Keep green and red for answer feedback only.
- **Avoid the vertical neck (Layout C) as the main view**, because every other screen and every Prompt uses a horizontal neck. **Confidence: medium.** The principles are well established, but **no study directly tests fretboard diagram orientation** (see §2.1).

---

## 1. Prior art: how fretboard apps lay out the neck on a phone

### 1.1 Per-app findings

#### Fretonomy (Strong Apps LLC): [App Store](https://apps.apple.com/us/app/fretonomy-learn-fretboard/id1279576225)
- **Orientation:** landscape. All four phone screenshots show the device held sideways (screenshot).
- **Neck visible:** a **fret window**. One drill screenshot shows roughly frets 2–5 with fret numbers above (screenshot). The text says you can practise "on any range of frets you choose: the first frets, a section in the middle, or the whole neck".
- **String order:** a reviewer writes that it "displays the fretboard from the guitarist's point of view, not vertically or as seen as if looking straight at the instrument" (review, icberry, 2021). Whether that means low E on top could not be confirmed from the screenshots, so it is **unverified**.
- **Answering:** note-name buttons under the neck (F♯, G, B♭ … are visible in a screenshot). Mic input: "Turn on mic detection and answer with your instrument instead of tapping the screen" (text).
- **Feedback:** a ✓ count, an ✗ count and a response-time readout (e.g. "1.40") in the drill header (screenshot). The colours for correct and wrong are **unverified**.
- **Heatmap:** "A heat map shows how well you know every fret", plus "Stats showing how fast you answer every single fret" (text). The palette is **unverified**.

#### JustinGuitar Note Trainer (Justin Guitar Ltd): [App Store](https://apps.apple.com/us/app/id6761114951)
- **Orientation:** landscape, horizontal neck (screenshot).
- **Neck visible:** a partial window of about 6–7 frets in the screenshots, with dot inlays (screenshot).
- **String order:** **unverified**.
- **Answering:** Name uses note buttons ("Gb G Ab A Bb B" under the Prompt "…fret of the D string?"). Find has the learner tap dots on the neck ("places on fretboard") (screenshot). Game menu: "Name the Note", "Find the Note", "Note Memory Quiz", "**Vertical** Memory Quiz" (screenshot).
- **Progression:** the settings screenshot shows Justin Sandercoe's string-by-string staging: "Level 1 – String 6 Only, Level 2 – Strings 6 & 5, Level 3 – Strings 6, 5 & 1, Level 4 – Strings 6 to 4 & 1, Level 5 – Strings 6 to 3 & 1, Level 6 – All strings" (screenshot). The text promises "smart repetition to reinforce weak spots".
- **Feedback:** the chosen correct button turns green (screenshot). Wrong-answer styling is **unverified**.
- **Heatmap:** none mentioned. A reviewer mentions "last attempt per section and your best attempt" (review).

#### Fret Pro (Fretboard Hacking LLC): [App Store](https://apps.apple.com/us/app/fretboard-pro/id1519679458)
- **Orientation:** portrait (screenshot).
- **Neck visible:** the main drill screen shows **no fretboard**. It has a large note name ("F#"), a string-number column 1–6 with the target string highlighted, and the caption "3rd String, 5th Fret" (screenshot). There is an optional "Virtual fretboard mode [that] automatically focuses on a 5-6 [fret] area of the fretboard when practicing on phone with narrow screen. No more scrolling around!" (text, v3.1.0 notes).
- **Answering:** Play: "Play notes on your real guitar or bass", using the built-in mic or an audio interface (text). Has "String Focus" to "hone in on a specific string until you know it by heart" (text). It uses "spaced-repetition techniques" (text).
- **Feedback:** a reviewer says notes "turn green or red" and otherwise "flash gray" (review).
- **Heatmap:** none mentioned. There is a "stats tab" (text).

#### Guitar Fretboard Addict: [App Store](https://apps.apple.com/app/id406919259)
- **Orientation:** **portrait with a vertical neck**: nut at the top, frets 0–12 running down the screen (screenshot). This is the closest prior art to prototype **Layout C**.
- **Neck visible:** frets 0–12 in one screen, and the text says "No fretboard scrolling".
- **String order:** E A D G B E from left to right, so **low E on the left**, chord-diagram style (screenshot).
- **Answering:** "Fret To Note" uses a note-name picker beside the neck. "Note To Fret" has the learner touch the fretboard (screenshot plus text: "Simply touch the fretboard…").
- **Feedback:** "Right: n" in green and "Wrong: n" in red counters (screenshot).
- **Heatmap:** "Simple color coded statistics show you where you are strong and weak on the fretboard" (text). The palette is **unverified**.

#### GuitarNotes – Master Fretboard: [App Store](https://apps.apple.com/us/app/id492150266)
- **Orientation:** landscape (screenshot).
- **Neck visible:** a **whole-neck view** from the nut to about fret 12 (screenshot).
- **String order:** **unverified**.
- **Answering:** "Guess the Note" (Name) marks the Position with a "?" and gives a **piano-keyboard-shaped set of 12 note buttons** (screenshot). "Locate the Note" (Find) highlights the target string with a coloured line and shows "Locate the note: F", and the learner taps the neck (screenshot). The text says "find every position it lives in across the fretboard".
- **Staging:** "Start with just one string and a few notes, then gradually build up to all six strings" (text).
- **Feedback:** ✓ and ✗ counters and a timer (screenshot). Colours are **unverified**.

#### FretGrid: Guitar & Bass Notes: [App Store](https://apps.apple.com/app/id6839615827)
- **Orientation:** portrait (screenshot).
- **Neck visible:** a **horizontal fret window** of about 5–6 frets ("Frets 6–9", "Frets 0–5") with a "Full neck 0–22" option (screenshot). The text says "focused 4-to-6 fret zones … or across the full 22-fret neck".
- **String order:** **high E on top** (E, B, G, D, A top to bottom, tab style). The target string has a tinted band (screenshot).
- **Answering:** "Live Mic mode, or tap silently in Touch Neck mode" (text).
- **Feedback:** the answered Position shows as a green note dot. The Prompt card shows the response time in ms (e.g. "640 ms") and a streak (screenshot).
- **Mastery:** "unlocks the next neck zone automatically once you reach **90% accuracy under 1,800 ms**", with FSRS-5 scheduling (text). This is almost identical to the spec's 90% / under 2 s rule.
- **Heatmap:** "full-neck Reflex Heatmap" showing "mastered (under 1.6s), learning, and review frets" (text). A "Neck map" tab is visible (screenshot).

#### FredsBoard: Fretboard Trainer: [App Store](https://apps.apple.com/us/app/-/id6757344687)
- **Orientation:** portrait (screenshot).
- **Neck visible:** a **horizontal 5-fret window** (e.g. frets 15–19) below a large Prompt ("E5 on the B string") (screenshot).
- **String order:** **unverified**.
- **Answering:** Play: "No buttons – just you and your instrument". The status line says "Listening… Play the note!" (text and screenshot).
- **Feedback:** the target Position glows green (screenshot). The text mentions "near-miss detection" in a recent update, as surfaced by search. That is **unverified** on the listing page itself.
- **Heatmap:** "Interactive Heat Map: View your fretboard color-coded by performance" (text). The screenshot legend is **green >80%, yellow >50%, red <50%**, which is red→green on a full neck from the open strings to fret 5 (screenshot). The same app also uses green for "correct", which is the clash the prototype ran into.

#### Fretboard Trainer (Düchtel): [App Store](https://apps.apple.com/app/id1486193335)
- **Orientation:** portrait, **no fretboard at all**. It shows a big note letter and plays it aloud (screenshot plus text).
- **Answering:** Play only: "uses your phones Microphone to listen to your Guitar" (text).
- **Fluency target:** "The goal is to be able to play any note on fret 3 within **2 seconds**" (screenshot caption).

#### Tenuto (musictheory.net): [App Store](https://apps.apple.com/us/app/tenuto/id459313476)
- **Orientation:** portrait. A short, wide **horizontal neck from frets 0–12** sits in a panel (screenshot).
- **String order:** labelled **E B G D A E from top to bottom**, so **high E on top** (screenshot).
- **Answering:** "Tap the button corresponding to the marked fretboard position(s). If the 2nd fret of the D string is marked, tap the 'E' button" (text). Tenuto is **Name-only**, with no Find exercise listed.
- **Feedback:** in the keyboard exercise screenshot the correct answer is green and wrong answers are red (screenshot). The fretboard exercise presumably works the same way, but that is **unverified**.
- **Heatmap:** none.

#### Yousician: [App Store](https://apps.apple.com/us/app/id959883039)
- **Orientation:** landscape, with a horizontal tab-like note highway (screenshot).
- **Answering:** Play: "real-time feedback that listens as you play" (text). "Perfect!" appears over notes as they are hit (screenshot).
- **Weak spots:** "Exercises that target your weak spots" (text). There is no fretboard heatmap.
- **String order:** a left-handed toggle exists, according to [Yousician support](https://support.yousician.com/hc/en-us/articles/202773522-Left-handed-option) (seen in a search snippet only, because the page returned 403). The default string order is **unverified**.
- It is not a note-location trainer.

#### Perfect Ear (Crazy Ootka Software): [App Store](https://apps.apple.com/us/app/perfect-ear-music-rhythm/id1440768353)
- The text lists a "Fully featured Fretboard Trainer with custom fretboards and tunings". Its layout and answer method are **unverified**, because the screenshots show only piano-keyboard exercises. Answer buttons use a filled-green versus outlined style (screenshot).

#### Music Theory by Justin Guitar (Musopia): [App Store](https://apps.apple.com/us/app/id6747342863)
- Portrait, with a **vertical neck strip** (nut at the top) labelled with note names on one string (screenshot). The text mentions a "Fretboard trainer that helps you memorize essential notes and chords" with "Immediate feedback". Other details are **unverified**.

#### Apps checked but not relevant, or not found
- **Fender Play** ([App Store](https://apps.apple.com/us/app/id1226057939)): "Scrolling tablature, chord charts, chord drills" and MatchMySound listening feedback (text). No note-location drill is listed.
- **Guitar Tricks** ([App Store](https://apps.apple.com/us/app/id931639254)): lists "Fretboard trainer" (text). The layout and mechanics are **unverified**.
- **Fretello** ([App Store](https://apps.apple.com/us/app/id1107957482)): a lesson app with "instant feedback on your playing" (text). No fretboard-note drill is listed.
- **JustinGuitar Lessons & Songs** ([App Store](https://apps.apple.com/us/app/id1176125504)): no note trainer is listed. It is superseded by the Note Trainer above.
- **Functional Ear Trainer** ([App Store](https://apps.apple.com/us/app/id1088761926)): an ear trainer with no fretboard.
- **Fretboard Warrior, Fretboard Hero, Fretboard Learn, Solfeg.io:** no matching guitar fretboard listing was found in App Store search. These were **not verified**.

### 1.2 Summary table

| App | Orientation | Neck visible | String order | Find answer | Name answer | Correct / wrong feedback | Heatmap |
|---|---|---|---|---|---|---|---|
| Fretonomy | Landscape (shot) | Window or chosen range (text) | "Guitarist's point of view" (review); exact order unverified | Tap, or mic (text) | Note buttons (shot) | ✓/✗ counts and time (shot) | Yes, palette unverified (text) |
| JustinGuitar Note Trainer | Landscape (shot) | ~6–7-fret window (shot) | Unverified | Tap dots (shot) | Note buttons (shot) | Green on correct (shot) | No; per-section best (review) |
| Fret Pro | Portrait (shot) | None by default; optional 5–6-fret focus (text) | n/a (string number list) | **Play** (text) | n/a | Green/red/grey (review) | No; stats tab (text) |
| Fretboard Addict | Portrait, **vertical** (shot) | 0–12, no scrolling (text, shot) | **Low E left**, nut top (shot) | Tap neck (text) | Note picker (shot) | Right/Wrong counters green/red (shot) | "Color coded statistics" (text) |
| GuitarNotes | Landscape (shot) | **Whole neck** ~0–12 (shot) | Unverified | Tap; string highlighted (shot) | **12 piano-style buttons** (shot) | ✓/✗ counters (shot) | Not listed |
| FretGrid | Portrait (shot) | Horizontal 4–6-fret zones, or full neck (text) | **High E top** (shot) | Tap or **Play** (text) | n/a | Green dot and ms (shot) | Yes, mastered / learning / review (text) |
| FredsBoard | Portrait (shot) | Horizontal 5-fret window (shot) | Unverified | **Play** only (text) | n/a | Green glow (shot) | Yes, **red/yellow/green** (shot) |
| Fretboard Trainer (Düchtel) | Portrait (shot) | **None** (shot) | n/a | **Play** only (text) | n/a | Points (text) | No |
| Tenuto | Portrait (shot) | Horizontal 0–12 panel (shot) | **High E top** (shot) | n/a | Note buttons (text) | Green/red (shot, keyboard exercise) | No |
| Yousician | Landscape (shot) | Tab highway (shot) | Unverified | Play (text) | n/a | "Perfect!" (shot) | Weak-spot exercises (text) |

**Patterns**
1. **No consensus on orientation**, but **horizontal necks dominate**: 8 of the 9 apps with a drill fretboard draw it horizontally, in portrait or landscape. The exception is Fretboard Addict, plus Justin's theory app strip and the Note Trainer's optional "Vertical Memory Quiz".
2. **On phones, windows beat whole necks.** Fret Pro added a 5–6-fret auto-focus specifically "when practicing on phone with narrow screen" (text). FretGrid and FredsBoard use 4–6-fret windows. The whole neck appears in GuitarNotes and Tenuto, and in heatmap or overview screens.
3. **Name is answered with 12 note buttons everywhere.** For Find, play-based apps often **drop the fretboard entirely** (Fret Pro, Düchtel, FredsBoard with only a small window).
4. **The industry already uses fluency thresholds close to the spec**: FretGrid's 90% under 1,800 ms and Düchtel's 2 s.
5. **Red→green heatmaps exist in the wild** (FredsBoard), and **so do red and green answer cues**. No app found separates the two palettes.

---

## 2. Learning science: what layout and interaction serve learning?

### 2.1 Spatial mapping, S-R compatibility and mental rotation

**What is established**
- **S-R compatibility:** responses are faster and more accurate when the spatial layout of stimuli corresponds to the layout of responses ([Fitts & Seeger 1953](https://doi.org/10.1037/h0062827)). The effect is formalised as "dimensional overlap" ([Kornblum, Hasbroucq & Osman 1990](https://doi.org/10.1037/0033-295X.97.2.253)).
- **Simon effect:** even a *task-irrelevant* stimulus location speeds or slows a spatially lateralised response ([Simon 1969](https://doi.org/10.1037/h0027448)). So where something appears on screen can interfere with where the hand goes.
- **Mental rotation:** the time to judge rotated shapes grows linearly with the angle of rotation ([Shepard & Metzler 1971](https://doi.org/10.1126/science.171.3972.701)). A neck drawn at 90° to the real one asks for a transformation that a matching neck does not.
- **Map alignment:** "You are here" maps that are misaligned with the viewer's environment cause systematic errors compared with aligned ones ([Levine, Jankovic & Palij 1982](https://doi.org/10.1037/0096-3445.111.2.157)). This is the closest analogue to "a fretboard diagram I use to find a spot on my real neck".

**Music-specific**
- Pianists acquire **trained vertical-to-horizontal mappings** from reading notation, and these generalise outside music: they were faster when lower stimuli mapped to leftward responses, and non-musicians showed the reverse ([Stewart, Walsh & Frith 2004](https://doi.org/10.3758/BF03194871), [PubMed 15129741](https://pubmed.ncbi.nlm.nih.gov/15129741/)). **Implication:** an arbitrary mapping *can* become automatic with enough practice. Conventions like tab (high E on top) or chord boxes (vertical) are learnable, but learning them is extra work.
- Pitch-space associations in **cello experts** are "situated and embodied", shaped by how their own instrument maps pitch to hand position ([Lachmair et al. 2019, online 2017](https://doi.org/10.1007/s00426-017-0898-y), [PubMed 28744607](https://pubmed.ncbi.nlm.nih.gov/28744607/)). Instrument-specific spatial maps are real and are tied to the instrument.
- **Gap:** no peer-reviewed study was found that compares fretboard diagram orientations (vertical vs horizontal, tab vs player's view) for learning or transfer. A targeted search turned up only the SPARC and piano work above. **Any claim that vertical "hurts transfer" is therefore an inference, not a finding.**

**Applying this to the four views of a right-handed neck**

| View | Nut | Strings | Relation to what the player sees looking down at the neck |
|---|---|---|---|
| Player's view | left | **low E on top** (nearest the eye, and also physically uppermost) | identical |
| Tab style (Tenuto, FretGrid) | left | high E on top | vertical **mirror** of the player's view; a familiar convention for tab readers |
| Chord box / Layout C | top | low E on left | the player's view **reflected across the diagonal** (axes swapped) |
| Audience view | right | low E on top | horizontal mirror |

Inference: the player's view needs zero transformations. Tab style needs one reflection, which experienced guitarists have already automatised through tab reading (by analogy to Stewart et al. 2004). Layout C swaps the axes, so "up the neck" becomes "down the screen". Chord boxes train guitarists in that mapping too, but chord boxes cover only about 4–5 frets and are never used to *locate* a single fret far up the neck. The bigger practical issue is **consistency**. If Name, Find, the reveal and the heatmap use different orientations, the learner has to map between them on every screen (map alignment, Levine et al. 1982). **Pick one orientation for every screen.**

**When does orientation matter at all?** It matters only when the learner must *read* or *tap* the diagram. With Play input for Find, the response is made on the real guitar, so screen-to-guitar S-R mapping drops out of the answer step. The diagram matters only for the reveal and the heatmap.

### 2.2 Retrieval practice and the testing effect
- Testing produces better long-term retention than restudying ([Roediger & Karpicke 2006](https://doi.org/10.1111/j.1467-9280.2006.01693.x)). Repeated *retrieval*, not repeated study, drives retention, and dropping Items from testing once they are recalled hurts later recall ([Karpicke & Roediger 2008](https://doi.org/10.1126/science.1152408)).
- Practice testing and distributed practice are the two techniques rated "high utility" in a large review ([Dunlosky et al. 2013](https://doi.org/10.1177/1529100612453266)).
- Feedback matters most after errors ([Pashler et al. 2005](https://doi.org/10.1037/0278-7393.31.1.3)). It also helps low-confidence correct answers ([Butler, Karpicke & Roediger 2008](https://doi.org/10.1037/0278-7393.34.4.918)).
- **Implications:** every Drill should be retrieval, never a "study the neck" screen with labels. The spec's "on a wrong answer: show the correct position(s) and replay the prompt" matches this research. Consider also showing the answer briefly on slow correct answers, which are a proxy for low confidence. Keep scheduling mastered Items at long intervals rather than retiring them.

### 2.3 Recognition vs recall and the Name/Find Directions
- Producing an answer (generation) leads to better memory than reading it ([Slamecka & Graf 1978](https://doi.org/10.1037/0278-7393.4.6.592)).
- Forward and backward retrieval of a paired association are strongly correlated but not identical ([Kahana 2002](https://doi.org/10.3758/BF03195769)). That supports ADR-0001's separate Name and Find Items, while warning that they will not be fully independent.
- **Mapping onto the product:**
  - **Name** with 12 note buttons is a 12-alternative forced choice. That is closer to *recognition* (the answer is on screen), although retrieving the name is still needed.
  - **Find** with **Play** is pure *production*: no candidates are shown, and the learner must generate a Position on the guitar. Find with **Tap** on a visible neck is in between, because the targets are visible.
  - Silent-Mode Find Attempts (Tap) are therefore probably easier than Play Attempts. Since every Attempt stores its Input Method (`CONTEXT.md`), Strength could weight Tap-Find Attempts below Play-Find Attempts. That is a design suggestion, and the size of the gap is **unverified**.

### 2.4 Fluency: response time vs accuracy alone
- **Automaticity as direct retrieval:** in instance theory, skill becomes automatic when answers are retrieved from memory instead of being computed, and response time keeps falling as a power function of practice ([Logan 1988](https://doi.org/10.1037/0033-295X.95.4.492)). On the fretboard, "computing" means counting up from an open string, an inlay or a known landmark. A latency criterion is what separates retrieval from counting, and accuracy alone cannot.
- **Fluency criteria in precision teaching:** Binder argues that accurate *and* fast performance (rate) predicts retention, endurance and application better than accuracy alone ([Binder 1996](https://doi.org/10.1007/BF03393163)).
- **Learning vs performance:** performance during practice can be a poor index of durable learning ([Soderstrom & Bjork 2015](https://doi.org/10.1177/1745691615569000)). Mastery judged on "recent Attempts" should include Attempts made **after a spacing gap**, not only Attempts from the same Session.
- **Is 90% and a median under 2 s sensible?**
  - Accuracy at 90% is a reasonable floor. **No study was found that gives a fretboard-specific number.** Two apps use almost the same threshold: FretGrid's 90% under 1.8 s ([listing](https://apps.apple.com/app/id6839615827)) and Düchtel's 2 s goal ([listing](https://apps.apple.com/app/id1486193335)). That is convergent practice, not evidence.
  - Response time is made of several parts. Choice time grows with the number of alternatives ([Hick 1952](https://doi.org/10.1080/17470215208416600); [Hyman 1953](https://doi.org/10.1037/h0056940)): Name has 12 note buttons, while Find-on-string has about 13 frets per string in Stage 1. Movement time grows with distance and target size ([Fitts 1954](https://doi.org/10.1037/h0055392)). For Play, add the spec's 80 ms stable-pitch hold plus the detector's analysis window.
  - **So one 2 s threshold means different things for Name+Tap, Find+Tap and Find+Play.** Keep 2 s as the default, but make it tunable **per Drill × Input Method**. An optional per-user motor baseline would help: time to play an open string, or to tap a highlighted target, subtracted from the response time. Without that, Play-Find will look "slow" because of motor and detection time, not because of memory.

### 2.5 Spaced repetition: declarative vs perceptual-motor
- Verbal and declarative memory: spacing improves retention, and the best gap grows with the retention interval ([Cepeda et al. 2006](https://doi.org/10.1037/0033-2909.132.3.354); [Cepeda et al. 2008](https://doi.org/10.1111/j.1467-9280.2008.02209.x)).
- Motor skills: spreading practice across days improves learning of a motor task ([Shea et al. 2000](https://doi.org/10.1016/S0167-9457(00)00021-X)). A meta-analysis finds the distributed-practice benefit is real but **smaller for complex tasks** ([Donovan & Radosevich 1999](https://doi.org/10.1037/0021-9010.84.5.795)). Sleep consolidates a learned keyboard melody ([Simmons & Duke 2006](https://doi.org/10.1177/002242940605400308)).
- **Implication:** the Position↔note fact is declarative and suits Item-level spaced repetition. The Play-Find motor component also benefits from spacing across days. The spec's daily 10-minute Session is a good fit for both. No source was found that says the two need *different* interval schedules, so a separate schedule for each is **unverified**.

### 2.6 One string at a time vs whole neck (part/whole, blocked/interleaved)
- **Part vs whole:** part-task training pays off for tasks of high complexity and **low organisation**, meaning parts that are fairly independent. Whole-task training is better when the parts are tightly coupled ([Naylor & Briggs 1963](https://doi.org/10.1037/h0041060); review in [Wightman & Lintern 1985](https://doi.org/10.1177/001872088502700304)). Fretboard Positions are largely independent facts, so **segmenting by string or fret range is justified.** A caution: principles taken from simple lab tasks don't always carry over to complex skills ([Wulf & Shea 2002](https://doi.org/10.3758/BF03196276)).
- **Pedagogues agree on segmenting:**
  - Justin Sandercoe's own app stages strings 6 → 6&5 → 6,5&1 → … → all ([Note Trainer listing](https://apps.apple.com/us/app/id6761114951), screenshot).
  - Tom Hess has learners "dissect the fretboard into segments of 4 frets each" and find every instance of one note per segment, playing "each note to the beat" with a metronome ([tomhess.net](https://tomhess.net/HowToMemorizeTheFretboardOnGuitar.aspx)). Note that tomhess.net also promotes his paid courses.
- **Blocked vs interleaved (contextual interference):** blocked practice looks better during practice, but random or interleaved practice leads to better retention and transfer ([Shea & Morgan 1979](https://doi.org/10.1037/0278-7393.5.2.179); review in [Magill & Hall 1990](https://doi.org/10.1016/0167-9457(90)90005-X); maths: [Rohrer & Taylor 2007](https://doi.org/10.1007/s11251-007-9015-8)). The same holds in music:
  - Beginning clarinettists who practised in random order were faster at retention ([Stambaugh 2010](https://doi.org/10.1177/0022429410385945)).
  - Advanced clarinettists' interleaved pieces were generally rated better ([Carter & Grahn 2016](https://doi.org/10.3389/fpsyg.2016.01251)).
- **Implication:** use part-task scope to **introduce** material (Stage range, strings unlocked a few at a time). **Interleave** within a Session: mix strings, Directions and Tracks rather than block "20 Prompts on string 3". "Find-on-string" can stay one-string-*per-Prompt* without being one-string-*per-Session*. Note the spec's "Guided: one string at a time" for L1 Find-on-string: if it means blocked per Session, it conflicts with this evidence.

### 2.7 Playing the real guitar vs tapping the screen
- **Transfer-appropriate processing:** memory performance depends on how well the processing at study matches the processing at test ([Morris, Bransford & Franks 1977](https://doi.org/10.1016/S0022-5371(77)80016-9)). **Encoding specificity:** retrieval cues work when they were part of the original encoding ([Tulving & Thomson 1973](https://doi.org/10.1037/h0020071)). Transfer falls as the learning and use contexts diverge, including the physical context and the modality ([Barnett & Ceci 2002](https://doi.org/10.1037/0033-2909.128.4.612)).
- The target use is "put a finger on the real neck" (Find) and "know what I'm fretting" (Name). **Play-Find matches the target processing exactly.** Tap-Find practises a screen-to-diagram mapping that then has to transfer. Instrument-specific spatial associations are embodied (Lachmair et al.), which points the same way.
- Vendor claims on listings agree, but they are not evidence. Fretonomy says mic answering means "practice carries straight over to the guitar in your hands", and FredsBoard says it "builds actual muscle memory".
- **Implication:** keep **Play as the default** for Find, as the spec says. Treat Tap-Find as a lower-fidelity fallback for Silent Mode. For Name, the target act is verbal or naming, so **note buttons are already transfer-appropriate**. Playing the note is optional, as the spec says. For the Ear Track, Play is what the spec makes the primary goal.

### 2.8 Interface constraints relevant to the four layouts
- **Touch targets:** Apple's HIG table lists iOS **default control size 44×44 pt and minimum 28×28 pt** ([HIG Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)). Layout A's 29–31 pt cells are therefore *above* Apple's stated minimum but *below* the default. This corrects the prototype note, which said "below Apple's 44pt minimum". A thumb-target study recommends about 9.6 mm targets for one-handed use ([Parhi, Karlson & Bederson 2006](https://doi.org/10.1145/1152215.1152260)).
- **Colour:** the HIG says to "Convey information with more than color alone" ([HIG Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)). Red-green colour-vision deficiency affects roughly 8% of men of European descent ([Birch 2012](https://doi.org/10.1364/JOSAA.29.000313)). Colormaps can be tuned so that people with colour-vision deficiency read them accurately (cividis: [Nuñez, Anderton & Renslow 2018](https://doi.org/10.1371/journal.pone.0199239)). A red→green heatmap fails both rules, and it also collides with green and red answer markers. That is the known prototype issue.

---

## 3. The four prototype layouts against the evidence

| | A: landscape whole neck | B: landscape Stage range + minimap | C: portrait vertical | D: portrait strip + lens |
|---|---|---|---|---|
| Smallest tap target | 29–31 pt (≥ HIG min 28, < default 44) | 40×48 pt | 58×53 pt | 56×102 pt |
| Orientation consistent with other screens | ✓ horizontal | ✓ horizontal | ✗ axes swapped | ✓ overview / ✗ the Find lens splits one string into two rows |
| Preserves linear fret geometry of the answer surface | ✓ | ✓ | ✓ (vertical) | ✗ for Find (fret 7 sits under fret 0) |
| Whole-neck context (landmarks, octave shapes) | ✓ | partial (minimap) | ✗ (scroll) | ✓ (read-only strip) |
| Fit for Silent-Mode Find (Tap) | weak (small targets) | **good** | good targets, mapping cost | targets good, geometry broken |
| Fit for Name | ok | ok | ok | **good** (big buttons) |
| Fit for heatmap (read-only) | **good** | ok | weak | ok |
| Prior art | GuitarNotes, Tenuto | Fretonomy, FretGrid, FredsBoard, Fret Pro focus mode | Fretboard Addict | none found in this form |

The D Find lens wraps one string onto two rows. That gives big targets but teaches a spatial layout the guitar doesn't have, which is the opposite of what S-R compatibility and TAP favour (§2.1, §2.7). This is an inference, **untested**.

---

## Recommendation

### Find-on-string
- **Default (Play):** a portrait Prompt screen with **no answer fretboard needed**: the string, the note and a listening indicator. This follows Fret Pro, FredsBoard and Düchtel. Answering on the guitar is the transfer-appropriate response (§2.7), and it removes the screen-to-guitar mapping problem (§2.1).
- **Reveal (wrong answer):** a **horizontal** neck that shows the Stage range, the correct Position marked, nut on the left, and inlay dots. The orientation must be the same as every other screen (§2.1).
- **Silent Mode (Tap):** **Layout B**, a landscape horizontal neck limited to the Stage range plus a minimap. Make **only the named string tappable**, and give that row extra height, to push the effective target toward 44 pt. Don't use D's split-string lens.

### Name-this-fret
- A **horizontal** neck that shows the Position with landmarks (nut, inlays, fret numbers), plus **12 large note buttons**. This is Layout D's portrait split: a read-only overview strip, a zoom on a **contiguous** horizontal window, and the buttons. It is the most common pattern (Tenuto, Fretonomy, JustinGuitar, GuitarNotes), and it uses no fretboard tap targets at all.

### Heatmap
- **Whole neck, horizontal, read-only** (Layout A's geometry). Landscape is acceptable, or a portrait overview strip with tap-to-zoom.
- Use a **single-hue or cividis-like sequential palette** for weak→strong, with numbers or a glyph per cell, plus a legend. **Keep green and red only for answer feedback.**
- Show the weaker of Name and Find per Position as ADR-0001 says, with a toggle for Name, Find or weaker.

### One orientation everywhere
Use a horizontal neck with the nut on the left. Choose **string order** as one setting applied app-wide. The default should be **tab style (high E on top)**, because guitarists already read tab, and the two closest competitors with visible labels (Tenuto, FretGrid) use it. Offer **player's view (low E on top)** as an option. This is the least certain choice: the evidence (§2.1) only says to be consistent. It does not say which convention wins.

### Confidence: **medium**
- **High** that Play is the right Find input, that Name should use buttons, that there should be one orientation across screens, and that the heatmap palette must be separated from the feedback colours. These rest on TAP, S-R compatibility, Apple HIG and colour-vision-deficiency evidence.
- **Low to medium** on horizontal vs vertical and on tab vs player's view. **No direct study exists**, and the arguments are by analogy (map alignment, mental rotation, Stewart et al.).

### What would change this
1. **A within-person on-device test (n=1 is fine for a personal app):** Silent-Mode Find on a new string, B vs C, alternating days, 1 week each. Measure Tap response time, accuracy, and then **Play-Find accuracy and response time on the real guitar for the same Items the next day**. If C transfers as well and is faster to tap, adopt C for Silent Mode.
2. **Tab vs player's-view A/B** on the reveal screen: measure Play-Find accuracy on the *next* Prompt for the same Position. If the player's view clearly helps, make it the default.
3. **Pitch-detector latency on device:** if Play median overhead is above about 0.5 s, the shared 2 s threshold must be split per Input Method (§2.4).
4. **A peer-reviewed study** of fretboard or tablature orientation and transfer. None was found.

### Concrete changes for `docs/SPEC.md` and tickets
- **§3 Learning model:**
  - Make the response-time threshold tunable **per Drill × Input Method**, and optionally subtract a per-user motor baseline.
  - Require that the Attempts counted toward Mastery include at least one **after a spacing gap** (e.g. on a later day), not only attempts within the same Session (§2.4, Soderstrom & Bjork 2015).
- **§3 Heatmap:** specify a colour-vision-deficiency-safe sequential palette, not red→green, plus a per-cell text or glyph. Reserve green and red for correct and wrong feedback. Fix the tiny open-string column markers by giving fret 0 a full-width cell, or a cell to the left of the nut.
- **§5 Find-on-string, "Guided: one string at a time":** clarify that this means **one string per Prompt**, and that strings are **interleaved within a Session** once unlocked (§2.6). Unlocking strings a few at a time, Justin-style, is fine for introducing material.
- **§5 Silent Mode:**
  - Name Layout B for Tap-Find, with only the target string tappable and target height ≥ 44 pt.
  - Store Input Method on every Attempt, which the spec already does, and weight Tap-Find below Play-Find in Strength (§2.3). Mastery rules may require some Play Attempts.
- **New UI setting:** string order (tab-style default, player's view option), applied to every fretboard view.
- **Correct the prototype note:** iOS HIG lists 44×44 pt as the *default* and 28×28 pt as the *minimum* control size.
- **Tickets:**
  - (a) Build the B-vs-C and tab-vs-player A/B tests as a Free Practice toggle.
  - (b) Measure detector latency on device.
  - (c) Heatmap palette and legend.
  - (d) Reveal screen using the shared horizontal neck component.
