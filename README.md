# Task Tracker

A daily goal planner built with React and Vite. Goals belong to a calendar date, so you can plan one day at a time and keep an archive of everything you set, completed, and left incomplete. Everything runs in the browser and is saved to local storage.

## Features

- Pick any day with previous/next day controls or the month calendar
- Add goals with a priority (low, medium, high) to the selected day
- Toggle completion, edit inline, delete, and clear completed goals
- Filter the selected day between all, active, and completed goals
- Per-day progress bar and counts
- Calendar markers show which days have completed and incomplete goals
- History archive lists every day with saved goals, expandable to show each goal and its status
- Jump from history back to any day to revisit or update it
- Deleting a goal removes it from that day's archive
- Light and dark themes
- Responsive, keyboard-friendly interface

## Getting started

```bash
npm install
npm run dev
```

Then open the local URL printed by Vite.

## Other commands

```bash
npm run build   # production build
npm run lint    # check code with ESLint
npm run preview # preview the production build
```

## Data

Goals and the selected theme are stored in this browser under the `task-tracker.goals.v1` and `task-tracker.theme` local storage keys. Older lists saved by earlier versions are migrated into the new format and assigned to today. Clearing site data resets everything. Each visitor gets their own private list; there is no shared database.

## Deploying to Cloudflare Pages

This project is a static Vite app. Push it to a GitHub or GitLab repository, then connect that repository in the Cloudflare dashboard:

1. Go to **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Choose the repository and click **Begin setup**.
3. Use the **React (Vite)** preset, or set:
   - Build command: `npm run build`
   - Build output directory: `dist`
4. The included `.node-version` file pins Node.js 22.23.4 for the build.
5. Click **Save and Deploy**. Your site will be available at a `*.pages.dev` URL.
