# TableTrek

A friendly times-table trainer for students. Built with **React + TypeScript** and
Vite, and designed to run locally with no backend or account required.

TableTrek is an early MVP: pick the tables you want to learn, study them with
flashcards, practise with instant feedback, then take a 10-question quiz. Progress
is saved in the browser so streaks and mastery build up over time.

## Features

- **Pick any tables from 1 to 12** — one table or a mixed set
- **Learn mode** — flashcards for a whole table, tap to hear any fact read aloud,
  hide the answers, and see which facts are already mastered
- **Practice mode** — 10 questions with instant feedback; answer by choosing or
  typing, then retry only the facts you missed
- **Quiz mode** — 10 questions with no hints, a timer, and a full answer review at
  the end
- **Mastery tracking** — a fact is mastered after 3 correct answers in a row
- **Tricky-fact suggestions** — the home screen highlights facts you get wrong and
  lets you practise just those
- **Saved progress** — accuracy, mastery, quiz history, and a daily streak are
  stored in `localStorage`
- **Light and dark themes** — follows the system theme on first load, with a toggle
  in the header
- **Responsive, keyboard-friendly UI** — press `1`–`4` to pick an answer and
  `Enter` to continue

## Run it locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open the URL Vite prints, usually <http://localhost:5173>.

On Windows you can also double-click **start.bat**, which installs dependencies on
first run and opens the app.

## Scripts

| Command           | What it does                              |
| ----------------- | ----------------------------------------- |
| `npm run dev`     | Start the Vite dev server with hot reload |
| `npm run build`   | Type-check and build to `dist/`           |
| `npm run typecheck` | Type-check without building             |
| `npm run preview` | Preview the production build              |

## How progress works

Every answer updates a per-fact record: correct count, wrong count, current streak,
and best streak. A fact becomes **mastered** at a streak of 3.

The home screen summarises the tables you currently have selected:

- **Facts mastered** — facts with a 3-answer streak
- **Accuracy** — total correct ÷ total attempts
- **Facts practised** — facts attempted at least once
- **Quizzes taken** — saved quiz results, newest first
- **Day streak** — consecutive local calendar days with at least one answer

Use **Reset progress** on the home screen to clear all saved data.

Everything is stored under the `tables-trainer.*` keys in `localStorage`. No data
leaves the device.

## Project structure

```text
index.html                 Vite entry + early theme script
public/favicon.svg         App icon
src/
  main.tsx                 React entry
  App.tsx                  Screen switching and app state
  index.css                All styles and theme tokens
  types.ts                 Shared TypeScript types
  lib/
    facts.ts               Tables, fact stats, mastery, day streak
    questions.ts           Question and multiple-choice generation
    storage.ts             localStorage persistence and theme preference
  hooks/
    useProgress.ts         Progress state + answer/quiz recording
    useTheme.ts            Light/dark theme state
  components/
    Header.tsx             Brand, home button, theme toggle
    Home.tsx               Hero, table picker, modes, progress dashboard
    TablePicker.tsx        Multi-select grid of tables 1–12
    LearnView.tsx          Flashcards with read-aloud and hide answers
    PracticeView.tsx       Instant-feedback practice round
    QuizView.tsx           Timed quiz with no hints
    ResultsView.tsx        Quiz score and per-question review
    Icons.tsx              Inline SVG icon set
```

## Roadmap ideas

The MVP is intentionally small. Natural next steps:

- Addition, subtraction, and division modes
- Adaptive question selection based on mastery
- A "daily challenge" with a shareable score
- Student profiles and class/teacher dashboards (would need a backend)
- Timed mode and per-table speed records
- Sound effects and celebration animations
- PWA install support for offline use on tablets

## License

Private prototype — add a license before distributing publicly.
