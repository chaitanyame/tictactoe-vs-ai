// ─── Game State (mutable) ───────────────────────────────────────────────────

export const state = {
  screen: 'start',          // 'start' | 'game' | 'replay'
  board: Array(9).fill(''), // '', 'X', 'O'
  currentPlayer: 'X',       // Human always X, AI always O
  gameOver: false,
  winner: null,             // 'X' | 'O' | 'draw' | null
  winningLine: null,        // [0,1,2] or null
  scores: { player: 0, ai: 0, draw: 0 },
  playerName: '',
  difficulty: 'medium',     // 'easy' | 'medium' | 'hard'
  moveHistory: [],          // [{index, player}, ...]
  undoUsed: false,
  aiThinking: false,
  theme: 'light',
  soundEnabled: true,
  replayStep: -1,
};

// ─── Event System ───────────────────────────────────────────────────────────

const listeners = {};

export function on(event, fn) {
  if (!listeners[event]) listeners[event] = [];
  listeners[event].push(fn);
}

export function emit(event, data) {
  if (!listeners[event]) return;
  for (let i = 0; i < listeners[event].length; i++) {
    listeners[event][i](data);
  }
}

// ─── Win-Line Constants ─────────────────────────────────────────────────────

const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
  [0, 4, 8], [2, 4, 6],            // diags
];

// ─── Internal Helpers ───────────────────────────────────────────────────────

function checkWinner() {
  for (const [a, b, c] of WIN_LINES) {
    if (state.board[a] && state.board[a] === state.board[b] && state.board[a] === state.board[c]) {
      return { winner: state.board[a], line: [a, b, c] };
    }
  }
  if (state.board.every(cell => cell !== '')) {
    return { winner: 'draw', line: null };
  }
  return null;
}

// ─── Public Actions ─────────────────────────────────────────────────────────

export function startNewGame(name, difficulty) {
  state.playerName = name;
  state.difficulty = difficulty;
  state.board = Array(9).fill('');
  state.currentPlayer = 'X';
  state.gameOver = false;
  state.winner = null;
  state.winningLine = null;
  state.moveHistory = [];
  state.undoUsed = false;
  state.aiThinking = false;
  state.replayStep = -1;
  state.screen = 'game';
  emit('state-change');
}

export function makeMove(index) {
  // Guard: reject move if game is over, cell taken, or AI thinking
  if (
    state.gameOver ||
    state.board[index] !== '' ||
    state.aiThinking
  ) {
    return false;
  }

  // Place current player's marker and record the move
  state.board[index] = state.currentPlayer;
  state.moveHistory.push({ index, player: state.currentPlayer });

  // Check for win or draw
  const result = checkWinner();
  if (result) {
    state.gameOver = true;
    state.winner = result.winner;
    state.winningLine = result.line;

    // Update scores
    if (result.winner === 'X') state.scores.player++;
    else if (result.winner === 'O') state.scores.ai++;
    else if (result.winner === 'draw') state.scores.draw++;

    emit('state-change');
    emit('move-made', { index, player: state.currentPlayer });
    emit('game-over', { winner: result.winner, line: result.line });
    return true;
  }

  // Game continues — toggle to the other player
  state.currentPlayer = state.currentPlayer === 'X' ? 'O' : 'X';

  emit('state-change');
  emit('move-made', { index, player: state.currentPlayer });
  return true;
}

export function undoMove() {
  // Need at least a human+AI pair to undo (2 moves)
  if (state.moveHistory.length < 2) return false;

  // Don't allow undo when game ended with a winner (scores already tallied)
  if (state.gameOver && state.winner && state.winner !== 'draw') return false;

  // Pop the last two moves (AI + human) and clear those cells
  const lastMove = state.moveHistory.pop();
  const secondLastMove = state.moveHistory.pop();

  state.board[lastMove.index] = '';
  state.board[secondLastMove.index] = '';

  state.currentPlayer = 'X';
  state.gameOver = false;
  state.winner = null;
  state.winningLine = null;
  state.undoUsed = true;

  emit('state-change');
  return true;
}

export function resetGame() {
  // Keep scores and playerName; reset everything else
  state.board = Array(9).fill('');
  state.currentPlayer = 'X';
  state.gameOver = false;
  state.winner = null;
  state.winningLine = null;
  state.moveHistory = [];
  state.aiThinking = false;
  state.replayStep = -1;
  state.screen = 'game';

  emit('state-change');
}
