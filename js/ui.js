// UI module — DOM rendering, event handling, screen management.

import { state, on, startNewGame, makeMove, undoMove, resetGame } from './state.js';
import { getAIMove } from './ai.js';
import { playClick, playWin, playLose, playDraw, playUndo, playStart } from './sounds.js';

// ── DOM refs ───────────────────────────────────────────────────────

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

const screenStart = $('#screen-start');
const screenGame = $('#screen-game');
const screenReplay = $('#screen-replay');
const boardEl = $('#board');
const replayBoardEl = $('#replay-board');
const statusEl = $('#status');
const scorePlayerEl = $('#score-player');
const scoreAiEl = $('#score-ai');
const scoreDrawEl = $('#score-draw');
const scorePlayerLabel = $('#score-player-label');
const replayCounter = $('#replay-counter');
const playerNameInput = $('#player-name');
const btnStart = $('#btn-start');
const btnUndo = $('#btn-undo');
const btnNewGame = $('#btn-new-game');
const btnReplay = $('#btn-replay');
const btnReplayPrev = $('#btn-replay-prev');
const btnReplayNext = $('#btn-replay-next');
const btnReplayAuto = $('#btn-replay-auto');
const btnReplayExit = $('#btn-replay-exit');
const themeToggle = $('#theme-toggle');
const soundToggle = $('#sound-toggle');

let replayTimer = null;

// ── Screen switching ───────────────────────────────────────────────

function showScreen(name) {
  [screenStart, screenGame, screenReplay].forEach(s => s.classList.remove('active'));
  if (name === 'start') screenStart.classList.add('active');
  else if (name === 'game') screenGame.classList.add('active');
  else if (name === 'replay') screenReplay.classList.add('active');
}

// ── Board rendering ────────────────────────────────────────────────

function renderBoard(container, board, winningLine, interactive) {
  const cells = container.querySelectorAll('.cell');
  cells.forEach((cell, i) => {
    cell.textContent = board[i];
    cell.className = 'cell';
    if (board[i] === 'X') cell.classList.add('x', 'taken');
    if (board[i] === 'O') cell.classList.add('o', 'taken');
    if (winningLine && winningLine.includes(i)) cell.classList.add('win');
    if (!interactive) cell.classList.add('replay-cell');
  });
}

function renderGame() {
  renderBoard(boardEl, state.board, state.winningLine, true);

  // Update status
  if (state.gameOver) {
    if (state.winner === 'X') statusEl.textContent = `${state.playerName} wins! 🎉`;
    else if (state.winner === 'O') statusEl.textContent = 'AI wins! 🤖';
    else statusEl.textContent = "It's a draw! 🤝";
  } else if (state.aiThinking) {
    statusEl.textContent = 'AI is thinking...';
  } else {
    statusEl.textContent = state.currentPlayer === 'X'
      ? `${state.playerName}'s turn (X)`
      : "AI's turn (O)";
  }

  // Scores
  scorePlayerEl.textContent = state.scores.player;
  scoreAiEl.textContent = state.scores.ai;
  scoreDrawEl.textContent = state.scores.draw;
  scorePlayerLabel.textContent = state.playerName || 'You';

  // Button states
  btnUndo.disabled = state.gameOver || state.aiThinking || state.moveHistory.length < 2;
  btnReplay.disabled = state.moveHistory.length === 0 || state.aiThinking;
}

// ── Replay ─────────────────────────────────────────────────────────

function startReplay() {
  if (state.moveHistory.length === 0) return;
  clearReplayTimer();
  state.replayStep = -1;
  state.screen = 'replay';
  showScreen('replay');
  renderReplayStep(0);
}

function renderReplayStep(step) {
  state.replayStep = Math.max(-1, Math.min(step, state.moveHistory.length - 1));
  const board = Array(9).fill('');
  for (let i = 0; i <= state.replayStep; i++) {
    const m = state.moveHistory[i];
    board[m.index] = m.player;
  }
  renderBoard(replayBoardEl, board, null, false);
  replayCounter.textContent = `Move ${state.replayStep + 1} of ${state.moveHistory.length}`;

  btnReplayPrev.disabled = state.replayStep <= 0;
  btnReplayNext.disabled = state.replayStep >= state.moveHistory.length - 1;
}

function clearReplayTimer() {
  if (replayTimer) { clearInterval(replayTimer); replayTimer = null; }
}

function exitReplay() {
  clearReplayTimer();
  state.screen = 'game';
  showScreen('game');
  renderGame();
}

// ── AI turn ────────────────────────────────────────────────────────

function triggerAI() {
  if (state.gameOver || state.currentPlayer !== 'O' || state.aiThinking) return;

  state.aiThinking = true;
  renderGame();

  setTimeout(() => {
    const move = getAIMove(state.board, state.difficulty);
    state.aiThinking = false;
    makeMove(move);
  }, 400 + Math.random() * 200); // Slight delay + jitter for natural feel
}

// ── Event handlers ─────────────────────────────────────────────────

function onCellClick(e) {
  const cell = e.target.closest('.cell');
  if (!cell) return;
  if (state.aiThinking) return;
  const index = parseInt(cell.dataset.index, 10);
  const success = makeMove(index);
  if (success) {
    if (state.soundEnabled) playClick();
    if (!state.gameOver) triggerAI();
  }
}

function onUndoClick() {
  const ok = undoMove();
  if (ok && state.soundEnabled) playUndo();
}

function onNewGameClick() {
  resetGame();
  if (state.soundEnabled) playStart();
}

function onReplayClick() { startReplay(); }

function onReplayPrev() { renderReplayStep(state.replayStep - 1); }
function onReplayNext() { renderReplayStep(state.replayStep + 1); }

function onReplayAuto() {
  if (replayTimer) {
    clearReplayTimer();
    btnReplayAuto.textContent = '▶ Auto Play';
  } else {
    btnReplayAuto.textContent = '⏸ Stop';
    if (state.replayStep >= state.moveHistory.length - 1) {
      renderReplayStep(-1); // Start from beginning
      setTimeout(() => renderReplayStep(0), 50);
    }
    replayTimer = setInterval(() => {
      if (state.replayStep >= state.moveHistory.length - 1) {
        clearReplayTimer();
        replayTimer = null;
        btnReplayAuto.textContent = '▶ Auto Play';
        return;
      }
      renderReplayStep(state.replayStep + 1);
    }, 800);
  }
}

function onReplayExit() { exitReplay(); }

function onStartGame() {
  const name = playerNameInput.value.trim() || 'Player';
  const diffRadio = document.querySelector('input[name="difficulty"]:checked');
  const diff = diffRadio ? diffRadio.value : 'medium';
  startNewGame(name, diff);
  showScreen('game');
  renderGame();
  if (state.soundEnabled) playStart();
}

// Enable start button when name is non-empty
playerNameInput.addEventListener('input', () => {
  btnStart.disabled = !playerNameInput.value.trim();
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
    e.preventDefault();
    if (state.screen === 'game') onUndoClick();
  }
});

// ── Theme ──────────────────────────────────────────────────────────

function getSystemTheme() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
  state.theme = theme;
  localStorage.setItem('tictactoe-theme', theme);
}

function toggleTheme() {
  const current = document.documentElement.dataset.theme;
  applyTheme(current === 'dark' ? 'light' : 'dark');
}

function initTheme() {
  const saved = localStorage.getItem('tictactoe-theme');
  applyTheme(saved || getSystemTheme());
}

// Listen for system theme changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  if (!localStorage.getItem('tictactoe-theme')) {
    applyTheme(getSystemTheme());
  }
});

// ── Sound toggle ───────────────────────────────────────────────────

function toggleSound() {
  state.soundEnabled = !state.soundEnabled;
  soundToggle.textContent = state.soundEnabled ? '🔊' : '🔇';
  localStorage.setItem('tictactoe-sound', state.soundEnabled ? '1' : '0');
}

function initSound() {
  const saved = localStorage.getItem('tictactoe-sound');
  state.soundEnabled = saved !== '0'; // Default on
  soundToggle.textContent = state.soundEnabled ? '🔊' : '🔇';
}

// ── Global state-change listener ───────────────────────────────────

on('state-change', () => {
  if (state.screen === 'game') renderGame();
});

on('game-over', ({ winner }) => {
  if (!state.soundEnabled) return;
  if (winner === 'X') playWin();
  else if (winner === 'O') playLose();
  else playDraw();
});

// ── Bind DOM events ────────────────────────────────────────────────

boardEl.addEventListener('click', onCellClick);
btnStart.addEventListener('click', onStartGame);
btnUndo.addEventListener('click', onUndoClick);
btnNewGame.addEventListener('click', onNewGameClick);
btnReplay.addEventListener('click', onReplayClick);
btnReplayPrev.addEventListener('click', onReplayPrev);
btnReplayNext.addEventListener('click', onReplayNext);
btnReplayAuto.addEventListener('click', onReplayAuto);
btnReplayExit.addEventListener('click', onReplayExit);
themeToggle.addEventListener('click', toggleTheme);
soundToggle.addEventListener('click', toggleSound);
playerNameInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') onStartGame();
});

// ── Init ───────────────────────────────────────────────────────────

initTheme();
initSound();
showScreen('start');
