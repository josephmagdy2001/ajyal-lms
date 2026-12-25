# AJYAL (أجيال) — Project Documentation

> Prepared from a code review of the final build `أجيال_AJYAL_Claude_النهائي.html`.
> Team credit inside the app: **Felo Elkes & Theador**.

---

## 1. Overview

**AJYAL** is an Arabic-first (RTL) educational web app for children from **KG1 up to Grade 12 (Thanaweya)**. It combines in one place:

- Education (languages, interactive lessons, games, riddles, stories, homework checking)
- Climate heroes (daily eco challenges, facts, carbon footprint quiz)
- Time management (weekly schedule, calendar, alarms)
- An AI friend ("Felo") for questions, drawing and stories
- Safety (one-tap call to parent)
- Gamification (points, levels, badges, avatars, certificates, parent rewards)
- A parent report area protected by a PIN

Target: phones first (mobile-first UI, safe-area insets, large tap targets).

---

## 2. Tech Stack & Constraints

| Area | Detail |
|---|---|
| Type | Single-file SPA: one `.html` with inline CSS + vanilla JS |
| Framework | None (no React/Vue, no build step, no bundler) |
| Language / Direction | Arabic, `dir="rtl"`; some English/French/German/etc. content with `dir="ltr"` |
| Rendering | Template-literal strings assigned to `innerHTML` into a single root container (`V`) |
| Persistence | `localStorage` under one key: `ajyal` (whole state object `S` serialized) |
| Browser APIs | Web Speech API (TTS + recognition), Web Audio (beeps), Notifications API, Vibration, Canvas (paint, color, football), File input with camera capture |
| AI | `claude.use('sample')` (Claude runtime) for chat, drawing, stories, homework check, coloring pages. Has an offline fallback (canned answers) |
| Assets | Logo embedded as base64 (`LOGO`); no external images/scripts |
| Size | ~420 KB, ~720 lines (long lines; a lot of it is the logo and data tables) |

### Theme tokens (CSS variables)
`--bg #eef6fb`, `--card #fff`, `--ink #14365d`, `--mute #5b6f86`, `--green #1b7f4b`, `--orange #f08a1c`, `--gold #f4b73f`, `--line #d6e3ee`.
Safe-area padding is applied on `:root`.

---

## 3. Architecture

### 3.1 Navigation model
- `go(fn)` pushes the current screen onto `stack`, then calls `fn()`.
- `back()` pops the stack and re-renders.
- `head(title)` renders the top bar (back button + title).
- `menu(title, items)` renders a tile grid: `items = [[emoji, label, fnName], ...]`.
- Every screen is a plain function (`home`, `edu`, `games`, `lessons`, `hw`, …) that rebuilds the view.

### 3.2 State (`S`) — persisted by `save()`
Main fields found in the code:

| Field | Meaning |
|---|---|
| `user` | `{ n: name, b: birth date, g: grade label, h: hobbies[], p: parent phone }` |
| `pts`, `spent` | Current points and points spent (total = `pts + spent`) |
| `streak`, `last` | Daily streak counter and last visit date |
| `done` | Completed language units |
| `ls` | Completed interactive lessons |
| `chDone` | Climate challenges done per date |
| `rs` | Riddles solved |
| `wr` | Words the child got wrong (review list) |
| `ev` | Events for schedule/calendar (`kind: week | cal`, title, time, day/date, `lead` minutes) |
| `mood` | Daily mood log |
| `dy` | Diary: `{ h: password data, e: entries[] }` |
| `rw` | Parent reward `{ t: title, p: points, b: base }` |
| `av`, `avo` | Selected avatar and unlocked avatars |
| `gd` | Date of last daily gift |

### 3.3 Age / grade adaptation
- At first login the student picks a **grade** (KG1 → Grade 12).
- `myLv()` converts the grade to a level number `0..12` (`GL` table; KG = 0).
- Each lesson has a range in `RNG` (or `r:[min,max]`); `fit(lesson)` filters lessons by the student's level. `SHOWALL` can override the filter.
- `body.kid` class is toggled for KG students (larger/simpler UI).

### 3.4 AI integration points
All AI features obtain the model through `claude.use('sample')` and degrade gracefully when it is not available:

| Feature | Use |
|---|---|
| Felo chat | System prompt `SYS` + conversation `msgs`, image input, optional read-aloud |
| Drawing from chat | AI returns SVG, sanitized by `cleanSVG` and shown by `drawSVG` |
| AI coloring pages | `aiColor(topic)` returns a closed-shape SVG for coloring |
| Illustrated stories | `stories()` generates a story by topic/hobby |
| Homework helper | `HWSYS` system prompt (never give final answer), `hw()` |
| Offline fallback | `LOCAL(q)` / `ready(q)` / `canned` Q&A for app questions |

Errors are mapped by `aiErr`. Permissions are handled with `claude.use('permissions')`.

---

## 4. Departments (Screens) & Features

### 4.0 Onboarding / Login (`login`, `demoLogin`)
- Fields: full name, birth date, grade (KG1 → Grade 12), hobbies (chips), parent phone.
- One-time registration, stored locally.
- Demo login available.
- Daily streak and visit tracking on startup.

### 4.1 Home (`home`)
Header: avatar + greeting, ⭐ points, 🔥 streak, hobbies line.
Main tiles:
1. 📚 Education
2. 🌍 Climate Heroes
3. ⏰ Time Management
4. 🤖 Felo (AI friend)
5. 🛡️ Safety
6. 🔭 Explore

Extra buttons: 🎁 Daily gift, 🔒 Secret diary, 🌳 Garden & achievements, ℹ️ About, 🚪 Logout / new account.

### 4.2 Education (`edu`)
Six sub-departments:

#### A) World Languages (`langs`, `units`, `learn`, `lesson`)
- 6 languages: English, French, German, Spanish, Russian, Italian.
- 8 units per language: Basics, Numbers, Colors, Family, Food, Animals, Nature & climate, Useful phrases.
- Word cards with emoji, text-to-speech, quizzes.
- Pronunciation practice with speech recognition (`spP`, `spWord`) using Levenshtein similarity (`lev`).
- "My words" review list for mistakes (`myw`).
- Grammar guides per language (`gram`) with level curriculum and rules.
- Completing a unit awards points and counts toward badges/certificates.

#### B) Games (`games`) — 10 games
| Game | Notes |
|---|---|
| 🧩 Puzzle | 2×2 / 3×3 / 4×4 sliding puzzle, optional custom picture upload, stopwatch |
| 🃏 Memory | Card matching |
| ⚡ Quick Math | Random + − × with multiple choice |
| 🔷 Complete the Pattern | Emoji patterns and number sequences |
| 🔍 Odd One Out | Category grouping |
| 🖼️ Picture & Word | Image-word matching |
| 🧠 General Knowledge | Quiz (`gkg`) |
| ⚽ Football vs Theador | Full canvas match (3 difficulty levels) + penalty shootout (5 rounds) |
| 🖍️ Coloring Book | Preset pictures + AI-generated pages, color palette |
| 🎨 Drawing Board | Canvas paint with colors and brush size |

#### C) Interactive Lessons (`lessons`, `lessonsF`, `lessonP`, `doneL`)
- **46 lessons across 10 subjects**: Math (9), Science (9), Arabic (7), Programming (4), English (4), Space (3), Egypt's History (3), Geography (3), Health (2), AI (2).
- Subject picker, then lessons filtered by the student's level.
- Each lesson: icon, steps, "did you know", short quiz, points on completion.
- Subject curriculum map (`CUR`) shows the learning path per subject.
- Lessons are plain data objects: `{ id, f (subject), t (title), e, c (color), gr, r:[min,max], s:[[icon,text]], x, q, z:[[question, correct, [wrong…]]] }`.

#### D) Fun Riddles (`riddles`, `riddle`, `mathR`)
- Levels (e.g. easy…), word riddles from table `R`, plus **unlimited generated math riddles**.
- Counts toward "Riddle Master" badge/certificate.

#### E) Illustrated Stories (`stories`)
- Choose a topic (space, environment, new friend, forest, undersea, or a story about the child's hobby) then AI composes a story.

#### F) Homework Helper (`hw`)
- Student types or photographs the question and writes their answer.
- **✅ Check my answer:** AI says correct / incomplete / wrong and where, gives a next step, **never the final answer**. Correct answers earn points.
- **📘 Similar example (5 points):** worked example with different numbers; does not solve the student's own question.
- Strict system prompt (`HWSYS`); image downscaling (`shrinkImg`); points are not deducted if the AI call fails.

### 4.3 Climate Heroes (`climate`)
- 🏆 **Daily challenge** (`chal`): one eco task per day, photo proof, +20 points, once per day.
- 🌱 **Important fact** (`fact`): rotating climate facts.
- 👣 **My carbon footprint** (`carbon`): multi-question quiz with a percentage result and confetti on a high score.

### 4.4 Time Management (`time`)
- 📅 **Weekly schedule** (`week`): recurring weekly items.
- 🗓️ **Calendar** (`cal`): dated events.
- Reminder lead time: 30 min / 10 min / at the time.
- Alarm overlay (`ring`, `stopAlarm`) with beep (Web Audio), vibration, and system notification.
- Notification permission via `askNotif`.

### 4.5 Felo — AI Friend (`chat`)
- Chat with history, quick local answers (`ready`, `QA`), then AI.
- 📷 image question, 🎤 voice input (speech recognition), optional read-aloud of replies.
- "Draw me a cat" style requests produce SVG drawings.
- Personalization from student profile (`prof`).
- Fallback answers about the app itself when AI is unavailable.

### 4.6 Safety (`safe`)
- Big red **"Call your parent now"** button (`tel:` link to the saved parent phone).
- "Send urgent message" button.
- Note that browsers cannot auto-dial without a tap.

### 4.7 Explore (`explore`, `dis`)
- Educational health topics list (e.g. diabetic foot ulcer): how it forms, symptoms, disclaimer "not a substitute for a doctor".

### 4.8 Daily Gift (`gift`)
- Once per day: random 3–10 points, confetti and sound.

### 4.9 Secret Diary (`diary`, `diaryHome`, `newDiary`, `viewDiary`)
- Create a password on first use, lock/unlock, write entries with a mood emoji and date, list and open past entries.

### 4.10 Garden & Achievements (`garden`)
- **6 levels:** Seed → Sprout → Plant → Tree → Forest → Full Garden (thresholds 0/20/60/150/300/600 total points) with progress bar.
- **7 badges:** first point, language starter, languages genius (5 units), challenge hero (3 days), riddle master (10), 100 points, 3-day streak.
- Links to avatars, rewards, certificates, parent report, mood.

### 4.11 Avatars (`avatars`)
- 10 characters; some unlocked by spending points (10–50).

### 4.12 Certificates (`certs`, `certP`)
- 4 printable certificates: Language Learning, Climate Hero (150 points), Riddle Master (10), Eco Friend (3 challenge days).
- Locked until earned; printable certificate layout.

### 4.13 Parent Zone
- **Reward (`rewards`)**: parent sets a reward and a point target; child sees progress bar. Protected by the last 4 digits of the parent phone.
- **Parent report (`parentR`)**: name, grade, hobbies, total points, language units, lessons, challenges, wrong words, recent moods.

### 4.14 Mood Check-in (`mood`)
- 5-emoji daily mood; last days history (feeds the parent report).

### 4.15 About (`about`)
- Idea, team credit (`CRED`), logo.

---

## 5. Cross-cutting Features

- **Gamification:** points, spend system, streak, levels, badges, confetti (`confetti`), sounds (`snd`).
- **Accessibility / UX:** text-to-speech (`speak`, `say`, `speakSmart` with voice picker `VOICES`/`pickV`), large tiles, KG mode, emoji-driven UI.
- **Offline-friendly:** everything except AI works with no network.
- **Security helpers:** `esc()` HTML escaping for user text, `cleanSVG()` for AI-generated SVG.
- **Stopwatch helper:** `newSW()` used by games.

---

## 6. Senior Frontend Review

### Strengths
- Zero dependencies, instant load, works offline.
- Clear screen-per-function structure; consistent `head()` / `menu()` building blocks.
- Content is data-driven (lessons, languages, riddles, certificates), so adding content is easy.
- Graceful AI fallback and safe handling of failed calls.
- Level filtering gives age-appropriate lessons.

### Risks / Technical debt
1. **Single huge file** — hard to maintain, review and test. Split into modules (state, router, screens, data, ai) and add a small build step.
2. **Functions defined more than once** (`lessons`, `lessonsF`, `lessonP`, `units`, `dis`, `certs`, `speak`, `draw`…): later "patches" override earlier ones. Merge into one definition each.
3. **`innerHTML` templates everywhere** — fine with `esc()`, but any missed escape is an XSS risk; consider a tiny template helper or DOM builders.
4. **Parent PIN = last 4 digits of the phone, stored client-side** — convenience only, not real security. The diary password is also client-side; verify it is hashed and treat it as privacy-lite, not secure.
5. **Whole state in one `localStorage` key** — no versioning/migration, no size guard, no export/import. Add `schemaVersion` and a backup/restore feature.
6. **Explore screen still links out to an external website** (WHO) — conflicts with the "everything inside the app" decision; replace with built-in text or remove.
7. **AI dependency** — works only inside the Claude runtime; any other host needs a backend proxy so keys are never shipped in the HTML.
8. **Content accuracy** — educational and health content should be reviewed by a teacher/doctor before release to children.
9. **No automated tests, no lint, no PWA manifest/service worker** — add Vitest/Playwright smoke tests, manifest + service worker for install/offline.
10. **A11y** — add ARIA labels on icon-only buttons, focus management on screen change, and `lang` attributes for mixed-language text.
11. **Privacy / child safety** — store minimal data, keep everything local, clear consent for photo upload and notifications.

### Suggested roadmap
1. Split the file into modules and remove duplicate definitions.
2. Add state versioning + backup/export.
3. Add PWA (manifest, service worker, install prompt).
4. Move AI behind a secured proxy if it must run outside Claude; add rate limiting.
5. Expand lesson content for the thinner subjects (Health, AI, History, Geography) across all grade bands.
6. Add teacher/parent dashboard with real authentication.
7. Add tests and CI.

---

## 7. Quick Reference — Function Index (by area)

- **Core:** `go`, `back`, `head`, `menu`, `home`, `login`, `demoLogin`, `logout`, `save`, `esc`
- **Education:** `edu`, `langs`, `units`, `learn`, `lesson`, `lessons`, `lessonsF`, `lessonP`, `doneL`, `riddles`, `riddle`, `mathR`, `stories`, `hw`, `gram`, `spP`, `spWord`, `myw`
- **Games:** `games`, `puzzle`, `memory`, `mathg`, `pattern`, `odd`, `picg`, `gkg`, `qg`, `football`, `fmatch`, `penalty`, `color`, `aiColor`, `paint`
- **Climate:** `climate`, `chal`, `fact`, `carbon`
- **Time:** `time`, `week`, `cal`, `addEv`, `delEv`, `evList`, `askNotif`, `ring`, `stopAlarm`, `beep`
- **AI / Felo:** `chat`, `ready`, `LOCAL`, `aiErr`, `cleanSVG`, `drawSVG`, `speak`, `speakSmart`
- **Gamification:** `garden`, `avatars`, `rewards`, `certs`, `certP`, `gift`, `mood`, `confetti`, `snd`, `parentR`
- **Other:** `safe`, `explore`, `dis`, `diary`, `diaryHome`, `newDiary`, `viewDiary`, `about`, `info`, `extAll`

---

*End of document.*
