# VISION INTO REALITY

A responsive personal vision and goal-tracking website built with plain HTML, CSS and JavaScript.

## Run locally
No build tools or package installation are needed. Open `index.html` in a browser, or use VS Code Live Server.

## Features
- Vision board: create, edit, search, filter and delete visions.
- Image/video inspiration uploads (browser-local; files limited to 2 MB).
- Goals linked to visions, target dates and editable milestones.
- Goal completion tracking, dashboard metrics and future timeline.
- Guided local Vision Coach (not an external AI model).
- Daily motivational quotes.
- JSON backup export.

## Data and limitations
This starter version stores data in the browser's localStorage. It is not synchronized across devices and should not be treated as cloud backup. Export JSON backups regularly. Media is stored as data URLs in localStorage, so large files are restricted. Authentication, shared cloud storage, a hosted database and a real AI API are not configured yet.

## Deploy
Enable GitHub Pages for this repository and select the `main` branch with the root folder as the source, or deploy the repository to a static host such as Vercel or Netlify.
