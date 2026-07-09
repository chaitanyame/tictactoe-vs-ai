/**
 * AI engine for Tic-Tac-Toe — minimax with 3 difficulty levels.
 *
 * Board: Array(9) of '', 'X' (human/minimizing), or 'O' (AI/maximizing).
 * Single export: getAIMove(board, difficulty)
 */

// --- Helpers -------------------------------------------------------------------

/**
 * Return indices of all empty cells on the board.
 * @param {string[]} board
 * @returns {number[]}
 */
function getEmptyCells(board) {
  const cells = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === '') {
      cells.push(i);
    }
  }
  return cells;
}

/**
 * Check if a player has won.
 * @param {string[]} board
 * @param {string} player - 'X' or 'O'
 * @returns {boolean}
 */
function checkWin(board, player) {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
    [0, 4, 8], [2, 4, 6],            // diags
  ];
  return lines.some(([a, b, c]) =>
    board[a] === player && board[b] === player && board[c] === player
  );
}

/**
 * Terminal evaluation.  Returns +10 for O win, -10 for X win, 0 for draw.
 * Returns null if the game is not over.
 * @param {string[]} board
 * @returns {number|null}
 */
function evaluate(board) {
  if (checkWin(board, 'O')) return 10;
  if (checkWin(board, 'X')) return -10;
  if (getEmptyCells(board).length === 0) return 0;
  return null;
}

/**
 * Minimax with optional depth limit.
 *
 * @param {string[]} board   - current board state
 * @param {number}   depth   - remaining depth (pass Infinity for "unlimited")
 * @param {boolean}  isMaximizing - true = O's turn (AI), false = X's turn (human)
 * @returns {{score: number, index?: number}}
 */
function minimax(board, depth, isMaximizing) {
  const terminal = evaluate(board);

  // Terminal or depth exhausted → return heuristic
  if (terminal !== null || depth === 0) {
    return { score: terminal !== null ? terminal : 0 };
  }

  const emptyCells = getEmptyCells(board);

  if (isMaximizing) {
    // O — maximize
    let best = { score: -Infinity, index: -1 };
    for (const idx of emptyCells) {
      const newBoard = board.slice();
      newBoard[idx] = 'O';
      const result = minimax(newBoard, depth - 1, false);
      if (result.score > best.score) {
        best = { score: result.score, index: idx };
      }
    }
    return best;
  } else {
    // X — minimize
    let best = { score: +Infinity, index: -1 };
    for (const idx of emptyCells) {
      const newBoard = board.slice();
      newBoard[idx] = 'X';
      const result = minimax(newBoard, depth - 1, true);
      if (result.score < best.score) {
        best = { score: result.score, index: idx };
      }
    }
    return best;
  }
}

/**
 * Pick a random element from an array.
 * @param {Array} arr
 * @returns {*}
 */
function randomPick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// --- Public API ----------------------------------------------------------------

/**
 * Return the best move index for the AI ('O') at the given difficulty.
 *
 * @param {string[]} board     - Array(9) of '', 'X', or 'O'
 * @param {string}   difficulty - 'easy' | 'medium' | 'hard'
 * @returns {number} cell index (0-8)
 */
export function getAIMove(board, difficulty) {
  const emptyCells = getEmptyCells(board);

  // First move — pick a random corner for variety (all difficulties)
  if (emptyCells.length === 9) {
    const corners = [0, 2, 6, 8];
    return randomPick(corners);
  }

  switch (difficulty) {
    case 'easy':
      return randomPick(emptyCells);

    case 'medium':
      if (Math.random() < 0.6) {
        return minimax(board, 2, true).index;
      }
      return randomPick(emptyCells);

    case 'hard':
      return minimax(board, Infinity, true).index;

    default:
      // Fallback: treat unknown difficulty as medium
      return minimax(board, 2, true).index;
  }
}
