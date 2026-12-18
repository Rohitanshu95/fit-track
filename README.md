# FitTrack

Mobile-first, installable fitness & nutrition tracking web app (PWA). Log meals with a photo using Vision AI (optimized for Indian home-style meals) alongside daily water, body weight, sleep, and gym workouts—all organized day by day.

## Tech Stack

- **Frontend (`client/`)**: React, Vite, PWA (`manifest.json` + service worker), Firebase Web SDK (Auth, Firestore, Storage)
- **Backend (`server/`)**: Node.js, Express, Firebase Admin SDK, Vision AI (meal photo nutrition estimation)

## Project Structure

```text
fit-track/
├── client/                 # React PWA frontend
│   ├── public/
│   │   ├── icons/          # App icons for PWA installability
│   │   └── manifest.json   # Web App Manifest
│   └── src/
│       ├── components/     # Reusable UI (BottomNav, ProgressRing, MealCard, etc.)
│       ├── config/         # Firebase client & app goal constants
│       ├── context/        # AuthContext, DateContext
│       ├── hooks/          # Custom React hooks (useDailyLog, useMeals, etc.)
│       ├── pages/          # Today, LogMeal, Workouts, Weekly, Auth
│       ├── services/       # API client & Firebase storage/firestore helpers
│       ├── styles/         # Global & mobile-first CSS
│       └── utils/          # Date, macro, and formatting helpers
├── server/                 # Node.js + Express backend
│   └── src/
│       ├── config/         # Env & Firebase Admin initialization
│       ├── controllers/    # Route handlers (meals, logs, workouts)
│       ├── middleware/     # Auth verification, upload handling, error handler
│       ├── prompts/        # Vision AI system prompts (Indian home-style meals)
│       ├── routes/         # Express API routes
│       ├── services/       # Vision AI & Firestore service layer
│       └── utils/          # Validation & response helpers
├── .gitignore
└── README.md
```

## Getting Started

1. **Client**: `cd client` → copy `.env.example` to `.env` → `npm install` → `npm run dev`
2. **Server**: `cd server` → copy `.env.example` to `.env` → `npm install` → `npm run dev`
