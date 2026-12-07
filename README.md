# BookVerse — Read More. Learn More. Become More.

BookVerse is a modern, frontend-only digital reading, book discovery, habit tracking, and personal knowledge retention platform built with **React**, **Vite**, **React Router**, **Recharts**, **Lucide React**, and browser **`localStorage`**.

> **Frontend Demo Transparency:** All data (library, reading sessions, goals, journal entries, knowledge cards, reviews, community posts, and AI assistant preview chat) runs locally in your browser via `localStorage`. Sample community content and the rule-based AI Assistant Demo Mode are clearly labeled.

---

## Core Modules & Features

### Public Website & Onboarding
- **Landing Page (`/`)**: Hero illustration, reading motivation cards, 4-step journey, 10-feature showcase, illustrative reader stories, featured book catalog, interactive FAQ accordion, and footer.
- **About & Features (`/about`, `/features`)**: Platform philosophy and capability overview.
- **Demo Auth & 4-Step Onboarding (`/signup`, `/login`, `/onboarding`)**: Collects reader interests (19 genres), reading experience, goals, display name, and avatar.

### Reader Application
- **Dashboard (`/dashboard`)**: Live KPI cards (*Books Read*, *Reading Time*, *Monthly Goal*, *Reading Streak*), Currently Reading quick page updater, Daily Goal progress ring, 14-day Reading Calendar, Weekly Recharts progress chart, Personalized Recommendations, Challenge/Achievement/Journal previews.
- **Discover Books (`/explore`) & Book Detail (`/book/:bookId`)**: Search, 19 genre filters, difficulty/length/rating filters, sorting, curated discovery collections, learning benefits, related books, reviews, and quick Knowledge Vault notes.
- **My Library (`/library`)**: Digital bookshelf tabs (*All*, *Want to Read*, *Currently Reading*, *Finished*, *Paused*, *Favorites*), manual book entry modal, progress updates, star ratings, and optional post-finish Learning Reflection prompt.
- **Reading Tracker (`/reading-tracker`)**: Refresh-safe reading stopwatch (`localStorage` timestamp persistence), manual session logger, page range validation, book progress ring, and explicit confirmation when reaching 100%.
- **Reading Goals (`/goals`)**: Create, edit, pause, and delete daily, weekly, monthly, annual, pages, and books goals with Recharts progress chart (+25 XP on completion).
- **Reading Challenges (`/challenges`)**: 8 built-in challenges + custom challenge creator with automatic progress calculation (+40 XP on completion).
- **Reading Journal (`/journal`)**: Notes, quotes, reflections, lessons, summaries, questions, and ideas with formatting toolbar and copy-ready Quote Collection.
- **Knowledge Vault (`/knowledge`)**: Save core book ideas, personal reflections, application examples, review reminders, and track *To Review* / *Reviewed* / *Applied* status (+10 XP).
- **Book Reviews (`/reviews`)**: Write, edit, delete, filter, sort, and mark reviews helpful (duplicate review per book prevented).
- **Reading Community (`/community`)**: Local demo feed with categories, create/edit/delete own posts, likes, bookmarks, comments, and guidelines.
- **Achievements (`/achievements`)**: 14 badges and 6 reader levels (*Curious Beginner* → *Literary Champion*) with celebration modal.
- **Personal Analytics (`/analytics`)**: Recharts bar, line, and pie charts across *This Week*, *This Month*, *Last Month*, *This Year*, and *All Time*, plus calculated non-AI insights.
- **AI Assistant Preview (`/assistant`)**: Clearly labeled Demo Mode chat using local rules and saved user data, isolated for future backend LLM integration.
- **Profile (`/profile`), Settings (`/settings`), Notifications & Global Search**: Profile editing, Light/Dark mode, 5 accent colors, Compact/Comfortable density, JSON export/import validation, reset demo data, and clear local data.

---

## Installation & Running Locally

### Prerequisites
- **Node.js (v18+)** and **npm**

```bash
cd bookverse
npm install
npm run dev
```

For production build and preview:

```bash
npm run build
npm run preview
```

---

## Feature Testing Checklist

1. **Public Flow**: Visit `/`, click **Start Your Reading Journey**, sign up, complete the 4-step `/onboarding`, and land on `/dashboard`.
2. **Persistence**: Add a book in `/library` or log a session in `/reading-tracker`, refresh the browser, and verify records persist.
3. **Refresh-Safe Timer**: Start the Reading Stopwatch on `/reading-tracker`, refresh the tab, and confirm elapsed time resumes accurately.
4. **Validation Guards**: Try submitting negative pages, pages exceeding `pageCount`, or an empty book title—confirm inline validation messages appear.
5. **100% Book Completion Guard**: Log pages up to a book's final page and confirm BookVerse asks before marking it *Finished*.
6. **Journal & Knowledge Vault**: Save a formatted note in `/journal`, save an idea in `/knowledge`, mark it *Applied*, and search it via the top global `SearchBar`.
7. **Theme & Backup**: Toggle Dark Mode, change accent colors in `/settings`, export JSON, clear local data, and re-import the backup JSON file.

---

## Uploading to GitHub

```bash
cd bookverse
git init
git add .
git commit -m "Initial commit: BookVerse reading & personal growth platform"
git branch -M main
git remote add origin https://github.com/<your-username>/bookverse.git
git push -u origin main
```

---

## Future AI Integration Suggestions

- **Backend AI Proxy**: Replace `generateDemoAssistantResponse` in `src/pages/AssistantPage.jsx` with a `fetch()` call to a secure backend endpoint so API keys never live in frontend code.
- **Note Summarization & Concept Explainer**: Send user-selected `journalEntries` and `knowledgeCards` to an LLM endpoint to generate weekly synthesis flashcards.
- **Mood & Goal Book Matching**: Rank expanded catalog metadata using semantic embeddings matched against the reader's `interests` and `readingPurpose`.
