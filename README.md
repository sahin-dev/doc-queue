# DocQueue 🏥

> Smart patient queue management for modern medical chambers.

## Features

- **Doctor / Assistant Portal** — Create a chamber, start a queue, advance / skip tokens
- **Patient View** — Search by chamber code, see live token progress, check your position & ETA
- **Real-time sync** — Shared persistent storage keeps all users in sync (5 s polling)
- **Absent / skip tracking** — Mark no-show patients and log them separately

---

## Tech Stack

| Layer       | Choice                        |
|-------------|-------------------------------|
| Bundler     | [Vite](https://vitejs.dev/) 5 |
| UI          | React 18 (functional + hooks) |
| Styling     | Inline styles + CSS variables |
| Persistence | `window.storage` (Claude env) / `localStorage` (standard) |

---

## Project Structure

```
docqueue/
├── index.html
├── vite.config.js
├── package.json
└── src/
    ├── main.jsx              # Entry point
    ├── App.jsx               # Root component + routing
    │
    ├── views/
    │   ├── HomeView.jsx      # Landing / navigation
    │   ├── DoctorView.jsx    # Doctor/assistant portal
    │   └── PatientView.jsx   # Patient search view
    │
    ├── components/
    │   ├── Navbar.jsx
    │   ├── Badge.jsx
    │   ├── Ticker.jsx        # Animated token number
    │   ├── QueueProgress.jsx # Progress bar + avg time
    │   ├── TokenHistory.jsx  # Seen / absent log
    │   ├── TokenChecker.jsx  # Patient position lookup
    │   └── AddPatientsPanel.jsx
    │
    ├── hooks/
    │   ├── useChambers.js    # Central chambers state + persistence
    │   └── usePolling.js     # Generic interval hook
    │
    ├── utils/
    │   ├── storage.js        # loadChambers / saveChambers
    │   └── helpers.js        # genId, timeAgo, formatDuration, calcAvgMs
    │
    └── styles/
        ├── global.css        # Reset + CSS custom properties
        └── sharedStyles.js   # Inline style constants + btnStyle()
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## Storage

In a **Claude artifact environment** the app uses `window.storage` (shared, persistent across users).  
In a **standard browser** it falls back to `localStorage` (per-device only).

To connect a real backend, replace `src/utils/storage.js` with your API calls — the rest of the app is storage-agnostic.
