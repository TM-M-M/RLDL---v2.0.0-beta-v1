# Project Revival — Combined

A merged Robtop Levels Demon List project. The updated Revival implementation is the source of truth for page behavior and level data; its code is organized to follow the simpler folder layout of the original list project.

## Stack

- JavaScript / JSX with React and TanStack Start
- CSS with Tailwind CSS v4
- HTML fallback page
- JSON level and editor data
- SVG and PNG assets

## Run locally

1. Install Node.js (LTS).
2. Open a terminal in this folder.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open the local URL printed in the terminal.

## Build

- `npm run build` creates a production build.
- `npm run preview` previews the production build locally.

## Folder layout

- `assets/` — difficulty faces, icons and game images
- `css/` — global application styles
- `data/` — level records, list order and editor data
- `js/components/` — shared React components
- `js/lib/` — scoring, content, video and error helpers
- `js/pages/` — home, list, leaderboard and roulette routes
- `src/` — TanStack Start router, server and application entry points
- `public/` — static files and the 404 fallback

The TypeScript source was converted to JavaScript/JSX. The project no longer depends on a TypeScript compiler or generator-specific build configuration.

GitHub calculates language percentages from the actual contents of tracked files. The project now uses the same JavaScript, CSS and HTML language family as the reference, but the exact percentages will naturally differ because Revival has a different amount of application code and styling. They should not be forced with unused filler files.
