# Devoraq — Developer Intelligence Workspace

**Devoraq** is a developer intelligence workspace that brings together GitHub analytics, coding-platform statistics, DSA progress, project insights, and developer activity into a unified workspace.

Built with a sophisticated workstation visual design, Devoraq provides a production-quality developer tooling experience.

---

## 🚀 Features Overview

### 1. 📊 GitHub Analytics
- **Live Profile Integration**: Fetches public statistics directly via GitHub REST API.
- **Repository Analytics**: Total repositories, total stars, forks, most starred project, and recently updated repos.
- **Language Breakdown**: Donut chart and percentage share of primary technologies.
- **Search & Sort**: Instant filtering and multi-column sorting (Most Starred, Recently Updated, Most Forked).
- **Session Caching**: Automatic caching to respect GitHub API rate limits.

### 2. 🧩 DSA Progress Tracker & Gamification
- **Manual Logging**: Log problems with Name, Platform (LeetCode, NeetCode, HackerRank, etc.), Difficulty (Easy, Medium, Hard), Topic (18+ categories), URL, and Date.
- **Streaks & Heatmap**: Calculates current active streak and longest streak, accompanied by a 28-day contribution heatmap.
- **Gamified Leveling**: Earn XP per problem solved (Easy: 10 XP, Medium: 25 XP, Hard: 50 XP) and advance across 7 developer levels (Rookie → Architect).
- **Dynamic Achievements**: Unlock badges based on real solved milestones.
- **LocalStorage Persistence**: Full offline persistence with backup JSON export & validation.

### 3. 🤖 AI Code Lab (Multi-Language Analyzer)
- **12+ Supported Languages**: Java, Python, JavaScript, TypeScript, C, C++, C#, Go, Rust, Kotlin, Swift, PHP + Auto-Detect.
- **Big-O Complexity Engine**: Calculates Big-O time complexity (\(O(1)\), \(O(n)\), \(O(n \log n)\), \(O(n^2)\), \(O(n^3)\)), space complexity, best/worst case.
- **Bug & Edge Case Detection**: Identifies index errors, syntax mistakes, division by zero, and unhandled boundary conditions.
- **Quality Rating (0–100)**: Evaluates readability, maintainability, efficiency, naming, and structure.
- **Same-Language Refactoring**: Generates clean, optimized code snippet in the **SAME** language submitted.
- **Explain Like I'm a Beginner**: Toggle simplified explanations for variables, loops, and logic.

### 4. 🗂️ Project Showcase
- Displays public repositories with stars, forks, last updated date, and live demo links.
- **Featured Projects**: Pin key repositories locally with persistent localStorage state.

### 5. ⚡ Global Command Palette (`Ctrl + K` / `Cmd + K`)
- Keyboard-accessible modal for instant navigation, logging new problems, changing usernames, and toggling themes.

### 6. 💳 Shareable Developer Profile Card
- Exportable developer summary card with copyable markdown text and visual stats.

---

## 🛠️ Tech Stack

- **Core**: React 18, Vite 6, JavaScript (ES6+)
- **Styling**: Tailwind CSS, PostCSS, Autoprefixer
- **Routing**: React Router v7
- **Charts & Data Viz**: Recharts
- **Icons & UI**: Lucide React, Framer Motion
- **Persistence**: LocalStorage & SessionStorage

---

## 📸 Screenshots

*(Add screenshots of Overview Dashboard, GitHub Analytics, DSA Tracker, and AI Code Lab here)*

---

## 💻 Installation & Setup

Clone the repository and run the development server:

```bash
# 1. Clone repository
git clone <repository-url>

# 2. Change into directory
cd devpulse

# 3. Install dependencies
npm install

# 4. Start Vite development server
npm run dev
```

The application will launch locally at `http://localhost:3000`.

---

## 🔑 Environment Variables & AI Integration

Devoraq operates out of the box with built-in multi-language static analysis for **Demo Analysis Mode**.

To enable custom real AI analysis via an API endpoint, create a `.env` file in the root directory:

```env
VITE_AI_API_KEY=your_openai_or_gemini_api_key
```

When `VITE_AI_API_KEY` is set, AI Code Lab will send semantic requests to the configured endpoint.

---

## 📂 Project Structure

```
devoraq/
├── public/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppLayout.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── Sidebar.jsx
│   │   └── ui/
│   │       ├── AchievementBadge.jsx
│   │       ├── BrandLogo.jsx
│   │       ├── ChartCard.jsx
│   │       ├── CommandPalette.jsx
│   │       ├── DevCardModal.jsx
│   │       ├── EmptyState.jsx
│   │       ├── ErrorState.jsx
│   │       ├── LoadingSkeleton.jsx
│   │       ├── Modal.jsx
│   │       ├── ProgressCard.jsx
│   │       ├── StatCard.jsx
│   │       └── Toast.jsx
│   ├── context/
│   │   ├── DsaContext.jsx
│   │   ├── ThemeContext.jsx
│   │   ├── ToastContext.jsx
│   │   └── UserContext.jsx
│   ├── pages/
│   │   ├── AiCodeLabPage.jsx
│   │   ├── DsaTrackerPage.jsx
│   │   ├── GithubAnalyticsPage.jsx
│   │   ├── OverviewPage.jsx
│   │   ├── ProjectsPage.jsx
│   │   ├── SettingsPage.jsx
│   │   └── WelcomePage.jsx
│   ├── services/
│   │   ├── codeAnalyzer.js
│   │   └── githubApi.js
│   ├── utils/
│   │   ├── exportImport.js
│   │   ├── gamification.js
│   │   └── scoreCalculator.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.js
└── README.md
```

---

## 🏗️ Production Build

To build the production bundle:

```bash
npm run build
```

To preview the built app locally:

```bash
npm run preview
```

---

## 🚀 Deployment Instructions

### Deploy to Vercel
1. Push your repository to GitHub.
2. Import the project into Vercel.
3. Vercel automatically detects Vite framework settings.
4. Click **Deploy**.

---

**Devoraq** — Developer Intelligence Workspace
