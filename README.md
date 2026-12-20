# Yes or No Oracle
live Demo : [https://yes-or-no123-sage.vercel.app/](https://yes-or-no123-sage.vercel.app/)

A lightweight, responsive Vue 3 web app that answers yes-or-no questions with an animated GIF verdict from the free [Yes/No API](https://yesno.wtf).

## Features

- **Instant verdicts in motion:** Fetches `yes`, `no`, or `maybe` responses with matching GIFs and color-coded badges.
- **Responsive & mobile-first:** Adapts cleanly from small phones (stacked input/button, `4:3` media frame) to desktop (`16:10` media frame, inline form).
- **Light & dark themes:** Automatically follows system `prefers-color-scheme` using CSS custom and `Tailwind` properties.
- **Accessible by default:** Labelled inputs, `aria-live` status regions, descriptive GIF `alt` text, and a static verdict panel when `prefers-reduced-motion: reduce` is enabled.
- **Resilient networking:** 10-second request timeout, response validation, and a one-click retry state on errors.

## Tech Stack

- **Framework:** Vue 3 (`<script setup>`)
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **API:** `https://yesno.wtf/api`

## Project Structure

```text
src/
  api/
    yesNo.js             # Fetch wrapper with 10s timeout and payload validation
  composables/
    useYesNo.js          # Reactive state machine (idle / loading / answer / error)
  components/
    AnswerStage.vue      # Renders idle orb, loading skeleton, error, or verdict
    QuestionForm.vue     # Question input, submit button, and quick-pick chips
  App.vue                # Page layout, ambient glows, and component wiring
  main.js                # Vue app mount
  style.css              # Tailwind import, theme tokens, and keyframes
```

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Build for production
npm run build

# 4. Preview the production build locally
npm run preview
```
