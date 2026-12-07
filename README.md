# Brain Fighter — 2P Quiz Fighting Arena

[![Play Live](https://img.shields.io/badge/▶_Play_Live-Browser-2ea44f?style=for-the-badge)](https://nicorueda.dev/fighting/)

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A **2-player same-screen quiz fighting game** built with **React**, **TypeScript**, and **Vite**. Pick a subject — or upload your own CSV syllabus — and battle head-to-head on a single screen: answer fast to attack, chain combos for a shield, and punish opponent mistakes with a **COUNTER!**.

> **Live App:** [nicorueda.dev/fighting](https://nicorueda.dev/fighting/)

---

## Features

- **2-Player Same-Screen Arena (`SOL` vs `OPUS`):** Built for both touchscreens/tablets and desktop play.
- **Combat Engine (`src/domain/combatEngine.ts`):**
  - 1,000 HP per fighter, `140` base damage + combo scaling (`+25` per streak up to `+100`).
  - **Shield:** Chain 3 consecutive correct answers to gain a defensive shield.
  - **Punish / Counter:** Wrong answers trigger a brief lockout (`750ms`) and leave the fighter vulnerable (`2.6s`) to a **×1.45 COUNTER!** hit.
- **Custom CSV Syllabus Uploader (`src/domain/customTemario.ts`):**
  - Import any custom study deck via CSV/TSV (`;`, `,`, or tab-delimited) and store it locally in `localStorage`.
  - Includes [`biologia_2_bachillerato.csv`](biologia_2_bachillerato.csv) as a ready-to-use example dataset.
- **Arcade Presentation:** Custom fighter sprites (`idle`, `attack`, `hit`), Canvas 2D VFX (`BattleVfxCanvas.tsx`), and synthesized Web Audio sound effects (`soundEffects.ts`).

---

## CSV Syllabus Format

You can upload your own questions from the main menu using a `.csv` file with the following columns:

```csv
pregunta;correcta;opcion2;opcion3;opcion4;categoria
¿Qué orgánulo produce la mayor parte del ATP celular?;Mitocondria;Ribosoma;Aparato de Golgi;Lisosoma;Célula
```

See [`biologia_2_bachillerato.csv`](biologia_2_bachillerato.csv) for a full example.

---

## Quick Start

**Option A — Play in your browser (no install):**

- Open **[nicorueda.dev/fighting](https://nicorueda.dev/fighting/)**

**Option B — Run locally:**

```bash
git clone https://github.com/NicoRuedaA/fighting.git
cd fighting
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

---

## Project Structure

```text
fighting/
├── public/sprites/            # Fighter sprites (Astra/Sol & Gale/Opus)
├── src/
│   ├── audio/                 # Synthesized Web Audio sound effects
│   ├── components/            # MainMenu, BattleStage, BattleVfxCanvas, QuizPanel, modals
│   └── domain/                # Pure combat engine, question generator, CSV parser, types
├── biologia_2_bachillerato.csv # Sample custom syllabus CSV
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## License

This project is licensed under the [MIT License](LICENSE).
