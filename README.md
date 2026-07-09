# Tic-Tac-Toe vs AI

A vanilla HTML/CSS/JS tic-tac-toe game — play against an AI opponent with three difficulty levels.

## Features

- **AI opponent** with 3 difficulty levels:
  - Easy — random moves
  - Medium — 60% minimax (depth 2), 40% random
  - Hard — full minimax (unbeatable)
- **Score tracker** across games (player wins / draws / AI wins)
- **Player name** input
- **Undo** last move pair (Ctrl+Z / ⌘Z)
- **Game replay** with auto-play step-through
- **Sound effects** via Web Audio API (no audio files)
- **Dark/light theme** toggle with system preference detection
- **Mobile responsive**
- **Keyboard accessible**

## Tech Stack

- HTML5, CSS3 (variables for theming), vanilla JavaScript (ES modules)
- Web Audio API for sounds
- Zero dependencies, zero build step

## Run Locally

```bash
# Serve with any static server
python3 -m http.server 8000
# Then open http://localhost:8000
```

Or just open `index.html` via a local dev server (ES modules require HTTP).

## Deploy

```bash
vercel --prod
```

## Project Structure

```
tictactoe/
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

## License

MIT
