# Tic-Tac-Toe vs AI

> A vanilla HTML/CSS/JS tic-tac-toe game — play against an AI opponent with three difficulty levels. Zero dependencies, zero build step.

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Deploy with Vercel](https://img.shields.io/badge/Deploy-Vercel-black?logo=vercel)](https://vercel.com)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-yellow?logo=javascript)](.)
[![Play Online](https://img.shields.io/badge/Play-TicTacToe--vs--AI-blue?logo=vercel)](https://tictactoe-vs-ai.vercel.app)

**[🎮 Play Now — Live Demo](https://tictactoe-vs-ai.vercel.app)**

---

## Features

- **AI opponent** with 3 difficulty levels:
  - **Easy** — random moves
  - **Medium** — minimax (depth 2) 60% of the time, random 40%
  - **Hard** — full-depth minimax (unbeatable)
- **Score tracker** across games (player wins / draws / AI wins)
- **Player name** input with persistent display
- **Undo** last move pair (Ctrl+Z / ⌘Z)
- **Game replay** with auto-play step-through
- **Sound effects** via Web Audio API (no audio files)
- **Dark/light theme** toggle with system preference detection
- **Mobile responsive** — plays great on phones and tablets
- **Keyboard accessible** — full interaction without a mouse
- **Preference persistence** — theme and sound settings saved to `localStorage`

## How the AI Works

The AI uses the **minimax algorithm** — a classic decision rule for two-player zero-sum games. It recursively evaluates every possible future board state to choose the move that maximizes its chance of winning while minimizing yours.

| Difficulty | Algorithm | Can you beat it? |
|---|---|---|
| Easy | Random move | ✅ Often |
| Medium | Minimax (depth 2) with 60% probability; random 40% | 🤔 Sometimes |
| Hard | Full minimax (unlimited depth) | ❌ Never (best you can get is a draw) |

On the first move of any game, the AI picks a random corner — even on Hard — to keep the opening varied.

## Gameplay Tips

| To win against… | Strategy |
|---|---|
| **Easy** | Any reasonable play works; the AI makes random moves so just control the center and build forks. |
| **Medium** | Play the center (cell 4). Build two-way threats (forks) — Medium's partial minimax sees depth 2 but misses deeper forks. |
| **Hard** | You cannot win. Play perfect tic-tac-toe (center → opposite corner → block) to force a draw. The first player to make a mistake loses. |

**Hard mode** is equivalent to playing against a perfect opponent — the best outcome is a draw. If you want to practice perfect play, use the replay feature after each game to review your moves and see where the AI exploited your error.

## Architecture

The app is built on a lightweight **pub/sub event system** — no framework, no router, no state management library:

| Module | Responsibility |
|---|---|
| `state.js` | Mutable game state object + pub/sub (`on` / `emit`), action functions (`makeMove`, `undoMove`, `resetGame`, `startNewGame`) |
| `ai.js` | Minimax engine — pure logic, no DOM access, no side effects |
| `ui.js` | DOM bindings, screen switching, event handlers — subscribes to `state-change` and `game-over` events |
| `sounds.js` | Web Audio API tone synthesis (no audio files to load) |
| `main.js` | Entry point — imports `ui.js` to bootstrap |

When any action mutates state, `state.js` emits a `'state-change'` event. `ui.js` listens and re-renders the active screen. This keeps rendering decoupled from game logic — the same architecture scales to far more complex apps without a framework.

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| Ctrl+Z / ⌘Z | Undo last move pair |
| Enter | Start game (from name input on start screen) |

## Tech Stack

- **HTML5** — semantic markup, 3-screen layout (start → game → replay)
- **CSS3** — custom properties for theming, `prefers-reduced-motion` support
- **JavaScript** — ES modules, pub/sub event system, minimax engine
- **Web Audio API** — synthesized sound effects (no audio files)
- **Zero dependencies, zero build step**

## Run Locally

```bash
# Serve with any static server (ES modules require HTTP)
python3 -m http.server 8000
# Then open http://localhost:8000
```

Or use any static file server:

```bash
npx serve .
# or
npx live-server .
```

## Deploy

One-click deploy to Vercel:

```bash
vercel --prod
```

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

Or deploy instantly from the [live demo](https://tictactoe-vs-ai.vercel.app) by forking the repo.

## Project Structure

```
tictactoe-vs-ai/
├── index.html          # 3-screen layout (start → game → replay)
├── css/
│   └── style.css       # CSS vars, dark/light theme, responsive, animations
├── js/
│   ├── state.js        # Game state + pub/sub event system
│   ├── ai.js           # Minimax engine (easy/medium/hard)
│   ├── sounds.js       # Web Audio tone generator
│   ├── ui.js           # DOM rendering, event handling, screens
│   └── main.js         # Entry point
├── vercel.json         # Vercel deploy config
└── README.md
```

## Browser Support

Works in all modern browsers that support ES modules:

- Chrome 61+
- Firefox 60+
- Safari 11+
- Edge 79+

## License

MIT
