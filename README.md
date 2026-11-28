# Avengers-Doomsday Prep 🎬

A zero-auth, mobile-first catch-up planner and readiness calculator for **Avengers: Doomsday** (releasing December 17 in India / December 18 globally).

Instead of dumping a 40-movie checklist on you, **Doomsday Prep** fits the essential Marvel catch-up into your actual weekly schedule, turns overflow titles into 30-second lore recaps, and lets you compare watchlists or share a custom *"Will Return in Avengers: Doomsday"* readiness card with friends.

🔗 **Live Demo:** `[Add your Vercel URL here]`

---

## ✨ Features

- **Time-Budget Watch Queue & Auto-Schedule:** Set how many hours per week you can actually watch. The planner calculates your remaining budget against the countdown to release day and auto-paces your Watch Queue onto actual calendar dates (*Tonight*, *Tomorrow*, etc.).
- **Smart Triage (Watch vs. Skip & Read):** Titles that don't fit your schedule automatically slide into the **Skip & Read** tab with concise 3-bullet lore recaps so you never walk into the theater confused.
- **1-Click Starting Presets:** Skip tedious box-checking with instant presets (*Stopped after Endgame*, *Movies only*, or *Complete Beginner*).
- **Tonight's Pick & Refreshers:** Highlights exactly what to watch next with dynamic pacing math, plus expandable plot refreshers on every title.
- **Multiplayer Friend Comparison (No Backend):** Share your URL (`?w=1,2,6`) with friends. Opening a shared link keeps your own `localStorage` intact and displays a comparison banner showing both readiness scores and the movies you both still need to watch together.
- **Viral Readiness Card Generator:** Create a personalized *"Will Return in Avengers: Doomsday"* card with your name/@handle, dynamic roast ranks (*Blipped*, *TVA Intern*, *Avenger-Level*, *Doctor Doom's Equal*), a **Post vs. 9:16 Story** toggle, native mobile image sharing, and 1-click posting to X.
- **Best Screens Guide:** Breaks down Dolby Cinema, Disney's **Infinity Vision** (EPIQ/PXL/PLF), 4DX, and Laser 2D—including why IMAX isn't available during opening week—with a quick city screen finder.
- **Searchable Lore FAQ:** Instant answers to the most common Multiverse Saga questions (Kang, Incursions, Anchor Beings, Earth-828, etc.) with a quick Google fallback.
- **Zero Auth & Instant Persistence:** Everything auto-saves locally in `localStorage`.

---

## 🛠️ Tech Stack

- **Framework:** [React](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Image Export:** [html-to-image](https://github.com/bubkoo/html-to-image)
- **Analytics & Hosting:** [Vercel](https://vercel.com/) + `@vercel/analytics`

---

## 📁 Project Structure

```text
doomsday-prep/
├── public/
│   └── og-image.png               # Social preview image for X, Reddit & WhatsApp
├── src/
│   ├── components/
│   │   ├── GuideAndFaq.jsx        # Best Screens guide & searchable Lore FAQ
│   │   └── ReadinessCard.jsx      # Exportable Post / 9:16 Story meme card modal
│   ├── data/
│   │   └── titles.js              # Curated 18-title dataset, runtimes, tiers & presets
│   ├── utils/
│   │   └── planner.js             # Countdown math, priority triage, scheduler & URL parser
│   ├── App.jsx                    # Main application UI & state
│   ├── index.css                  # Tailwind CSS v4 entry
│   └── main.jsx                   # App entry + Vercel Analytics
├── index.html                     # Open Graph & Twitter Card meta tags
└── vite.config.js                 # Vite + Tailwind plugin config
```

---

## 🚀 Getting Started Locally

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/doomsday-prep.git
   cd doomsday-prep
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

---

## 🌍 Deployment

This is a 100% static client-side app with zero environment variables required.

1. Push the repository to GitHub.
2. Import the project into [Vercel](https://vercel.com/) (Framework Preset: **Vite**).
3. Update the `og:image` and `twitter:image` URLs in `index.html` to your live production domain.
4. Enable **Web Analytics** in your Vercel project dashboard.

---

## ⚠️ Disclaimer

This is an independent, fan-made utility built for fun and learning. It is not affiliated with, endorsed by, or connected to Marvel Studios or The Walt Disney Company.



# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
