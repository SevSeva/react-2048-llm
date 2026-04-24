// it is always a square, so elements are same N of rows
export const GAME_SIZE = 4;
export const LEGAL_DIRECTIONS = ['up', 'down', 'left', 'right'];

export function createEmptyBoard() {
  return Array.from({ length: GAME_SIZE }, () => Array(GAME_SIZE).fill(0));
}

export function cloneBoard(board) {
  return board.map((row) => row.slice());
}

export function emptyCells(board) {
  const cells = [];

  for (let row = 0; row < GAME_SIZE; row++) {
    for (let cell = 0; cell < GAME_SIZE; cell++) {
      if (board[row][cell] === 0) cells.push([row, cell]);
    }
  }

  return cells;
}

export function boardWithRdmCellGen(board, rdmNumber = Math.random) {
  const cells = emptyCells(board);

  if (cells.length === 0) return board;

  const [row, cell] = cells[Math.floor(rdmNumber() * cells.length)];

	// remember? in this game there is 90% chance I get a 2 and 10% chance for a 4
	const next = cloneBoard(board);
  next[row][cell] = rdmNumber() < 0.9 ? 2 : 4;

  return next;
}

export function createInitialBoard(rdmNumber = Math.random) {
	// we do this to create 2 initial vals
  return boardWithRdmCellGen(boardWithRdmCellGen(createEmptyBoard(), rdmNumber), rdmNumber);
}

function transpose(board) {
  return board[0].map((_, idx) => board.map((row) => row[idx]));
}

function reverseRows(board) {
  return board.map((row) => row.slice().reverse());
}

export function boardsAreEqual(board, result) {
  for (let row = 0; row < GAME_SIZE; row++) {
    for (let cell = 0; cell < GAME_SIZE; cell++) {
      if (board[row][cell] !== result[row][cell]) return false;
    }
  }
  return true;
}

function mergeRowValues(row) {
	// 0 is our "non value" and not to show on board but bettern than null in this case
	const filtered = row.filter((value) => value !== 0);
  const merged = [];
  let gains = 0;

  for (let i = 0; i < filtered.length; i++) {
    if (filtered[i] === filtered[i + 1]) {
      const newValue = filtered[i] * 2;
      merged.push(newValue);
      gains += newValue;
      i++;
    } else {
      merged.push(filtered[i]);
    }
  }
  
	while (merged.length < GAME_SIZE) merged.push(0);

  return { row: merged, gains };
}

export function moveLogic(board, direction) {
  let before;
  let after;

  switch (direction) {
    case 'up':
      before = transpose;
      after = transpose;
      break;
    case 'down':
      before = (board) => reverseRows(transpose(board));
      after = (board) => transpose(reverseRows(board));
      break;
    case 'left':
      before = (board) => board;
      after = (board) => board;
      break;
    case 'right':
      before = reverseRows;
      after = reverseRows;
      break;
    default:
      throw new Error(`Command not found: ${direction}`);
  }

  let gains = 0;

  const mergedBoardStuff = before(board).map((row) => 
        {
            const result = mergeRowValues(row);
            gains += result.gains;
            return result.row;
        }
    );

  const result = after(mergedBoardStuff);

  return { board: result, gains, updated: !boardsAreEqual(board, result) };
}

export function canPlayerMove(board) {
  for (const direction of LEGAL_DIRECTIONS) {
    if (moveLogic(board, direction).updated) return true;
  }
  return false;
}

export function didPlayerWin(board, target = 2048) {
  for (const row of board) {
    for (const value of row) if (value >= target) return true;
  }
  return false;
}
