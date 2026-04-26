import { moveLogic, emptyCells, cloneBoard, GAME_SIZE, LEGAL_DIRECTIONS } from './core.js';

function heuristicModelling(board) {
  let empty = 0;
  let maxValue = 0;
  let mono = 0;

  for (let row = 0; row < GAME_SIZE; row++) {
    for (let cell = 0; cell < GAME_SIZE; cell++) {
      const value = board[row][cell];
      if (value === 0) empty++;
      if (value > maxValue) maxValue = value;
    }
  }

  const boardSides = [board[0][0], board[0][3], board[3][0], board[3][3]];
  const boardSidesGains = boardSides.includes(maxValue) ? maxValue : 0;

  // Monotonicity check - both vertical and horizontal, good pairs means mono goes up
  for (let row = 0; row < GAME_SIZE; row++) {
    for (let cell = 0; cell < GAME_SIZE - 1; cell++) {
      if (board[row][cell] >= board[row][cell + 1]) mono++;
    }
  }
  for (let cell = 0; cell < GAME_SIZE; cell++) {
    for (let row = 0; row < GAME_SIZE - 1; row++) {
      if (board[row][cell] >= board[row + 1][cell]) mono++;
    }
  }

  // So I found out 128 is the median value to use as constant within the heuristics
  return empty * 128 + boardSidesGains + mono * 8;
}

function expectimaxAlgo(board, depth, isPlayerMove) {
  if (depth === 0) return heuristicModelling(board);

  if (isPlayerMove) {
    let best = -Infinity;

    for (const direction of LEGAL_DIRECTIONS) {
      const { board: next, updated } = moveLogic(board, direction);
      if (!updated) continue;
      const score = expectimaxAlgo(next, depth - 1, false);
      if (score > best) best = score;
    }

    return best === -Infinity ? heuristicModelling(board) : best;
  }

  let total = 0;
  const cells = emptyCells(board);

  if (cells.length === 0) return heuristicModelling(board);

  const sample = cells.length > 4 ? cells.slice(0, 4) : cells;

  for (const [row, cell] of sample) {
    for (const [value, probability] of [[2, 0.9],[4, 0.1]]) {
      const next = cloneBoard(board);
      next[row][cell] = value;
      total += probability * expectimaxAlgo(next, depth - 1, true);
    }
  }

  return total / sample.length;
}

export function algoSuggestion(board, depth = 3) {
  let best = null;
  let bestScore = -Infinity;

  for (const direction of LEGAL_DIRECTIONS) {
    const { board: next, updated } = moveLogic(board, direction);
    if (!updated) continue;
    const score = expectimaxAlgo(next, depth - 1, false);
    if (score > bestScore) {
      bestScore = score;
      best = direction;
    }
  }

  return best;
}
