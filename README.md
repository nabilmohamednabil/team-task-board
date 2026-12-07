# Team Task Board

A small React and TypeScript task board built with Vite. Tasks and filters are saved in browser local storage. Team members and projects load from the included slow, occasionally failing mock API.

See [PROJECT_GUIDE.md](./PROJECT_GUIDE.md) for a plain-language overview of the app's workflow and data flow.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Install and run

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. To run the production build and tests:

```sh
npm run build
npm test
```

## Project structure

- `src/state/tasksReducer.ts` contains the pure task reducer.
- `src/state/TaskStateProvider.tsx` exposes separate state and action contexts.
- `src/hooks` contains reference data, debouncing, derived task list, and summary logic.
- `ANSWERS.md` contain the assessment responses.
