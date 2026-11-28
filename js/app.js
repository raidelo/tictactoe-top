const EMPTY_CELL = " ";

const DEFAULT_NAMES = { X: "Player X", O: "Player O" };

const CROSS = `
<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
  <line x1="9" y1="9" x2="23" y2="23" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>
  <line x1="23" y1="9" x2="9" y2="23" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>
</svg>
`;

const CIRCLE = `
<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
  <circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>
</svg>
`;

const APPLY = `
<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
  <polyline points="7,17 13,23 25,9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;

/** @typedef {string[][]} Board */
/** @typedef {"playing" | "blocked"} GameStatus */
/** @typedef {{
 * currentTurn: () => string,
 * play: (row: number, column: number) => undefined,
 * gameStatus: () => GameStatus,
 * setStatusPlaying: () => undefined,
 * setStatusBlocked: () => undefined,
 * showBoard: () => string,
 * resetBoard: () => undefined,
 * board: () => string[][],
 * playerX: () => string,
 * playerO: () => string
 * leftPlays: () => number
 * winner: () => "X" | "O" | null
 * }} TicTacToe
 * */

/**
 *
 * @param {string} fill
 * @returns {Board}
 */
function getEmptyBoard(fill) {
  let board = [];
  for (let i = 0; i < 3; i++) {
    let row = [];
    for (let j = 0; j < 3; j++) {
      row.push(fill);
    }
    board.push(row);
  }
  return board;
}

/**
 *
 * @param {string[]} row
 * @returns {boolean}
 */
function isWinningRow(row) {
  return row[0] === row[1] && row[1] === row[2] && row[0] !== " ";
}

/**
 *
 * @param {number} colIndex
 * @param {Board} board
 * @returns {boolean}
 */
function isWinningCol(colIndex, board) {
  return (
    board[0][colIndex] === board[1][colIndex] &&
    board[1][colIndex] === board[2][colIndex] &&
    board[0][colIndex] !== " "
  );
}

/**
 *
 * @param {Board} board
 * @returns {"X" | "O" | null}
 */
function findWinner(board) {
  for (const row of board) {
    if (isWinningRow(row)) {
      return row[0];
    }
  }
  for (let i = 0; i < 3; i++) {
    if (isWinningCol(i, board)) {
      return board[0][i];
    }
  }
  if (
    board[0][0] === board[1][1] &&
    board[1][1] === board[2][2] &&
    board[0][0] !== " "
  ) {
    return board[0][0];
  }
  if (
    board[2][0] === board[1][1] &&
    board[1][1] === board[0][2] &&
    board[2][0] !== " "
  ) {
    return board[2][0];
  }
}

/**
 *
 * @param {string} playerX
 * @param {string} playerO
 * @returns {TicTacToe}
 */
function createTicTacToe(playerX, playerO) {
  let board = getEmptyBoard(" ");
  let currentTurn = playerX;
  let gameStatus = "blocked";
  /** @type {"X" | "O" | null} */
  let winner = null;
  let leftPlays = 9;

  return {
    currentTurn() {
      return currentTurn;
    },
    showBoard() {
      return board
        .map((row) => {
          return row.join(" | ");
        })
        .join("\n---------\n");
    },
    play(row, column) {
      if (board[row][column] !== EMPTY_CELL) {
        throw new Error("Cell already played");
      }
      board[row][column] = currentTurn;
      winner = findWinner(board);
      if (winner || leftPlays === 1) {
        gameStatus = "blocked";
      }
      leftPlays -= 1;
      currentTurn = currentTurn === playerX ? playerO : playerX;
    },
    leftPlays() {
      return leftPlays;
    },
    setStatusPlaying() {
      gameStatus = "playing";
    },
    setStatusBlocked() {
      gameStatus = "blocked";
    },
    gameStatus() {
      return gameStatus;
    },
    board() {
      return board;
    },
    resetBoard() {
      board = getEmptyBoard(" ");
      leftPlays = 9;
    },
    playerX() {
      return playerX;
    },
    playerO() {
      return playerO;
    },
    winner() {
      return winner;
    },
  };
}

/**
 *
 * @param {string} selector
 */
function $(selector) {
  const node = document.querySelector(selector);
  if (!node) throw new Error(`Element with selector \`${selector}\` not found`);
  return node;
}

const cElement = (tag) => document.createElement(tag);

/**
 *
 * @returns {HTMLButtonElement}
 */
function createStartNewGameButton() {
  const label = cElement("span");
  label.textContent = "Start new game";
  const button = cElement("button");
  button.classList.add("general-button");
  button.id = "main-button";
  button.type = "button";
  button.append(label);
  return button;
}

/**
 *
 * @returns {HTMLDivElement}
 */
function createPlayerNamesDiv() {
  const playerXRow = createPlayerNameRow("X");
  const playerORow = createPlayerNameRow("O");
  const div = cElement("div");
  div.classList.add("player-names");
  div.append(playerXRow, playerORow);
  return div;
}

/**
 *
 * @param {"X" | "O"} playerSymbol
 * @returns {HTMLDivElement}
 */
function createPlayerNameRow(playerSymbol) {
  const symbol = getSymbol(playerSymbol);
  const input = cElement("input");
  input.type = "text";
  input.id = `player-${playerSymbol.toLowerCase()}-name`;
  const apply = cElement("button");
  apply.type = "button";
  apply.classList.add("apply-input-button", "general-button");
  apply.dataset.target = input.id;
  apply.replaceChildren(getApplySymbol());
  const div = cElement("div");
  div.append(symbol, input, apply);
  div.classList.add("player-name-row");
  return div;
}

/**
 *
 * @returns {HTMLDivElement}
 */
function createGrid() {
  const grid = cElement("div");
  grid.id = "board";

  return grid;
}

/**
 *
 * @param {string} playerX
 * @param {string} playerO
 * @returns {HTMLDivElement}
 */
function createSummaryDiv(
  playerX = DEFAULT_NAMES.X,
  playerO = DEFAULT_NAMES.O,
) {
  const playerXCol = createSummaryColumn(
    playerX,
    "player-x-summary",
    "player-x-label",
    "player-x-score",
  );
  const drawsCol = createSummaryColumn(
    "Draws",
    "draws-summary",
    "draws-label",
    "draws-score",
  );
  const playerOCol = createSummaryColumn(
    playerO,
    "player-o-summary",
    "player-o-label",
    "player-o-score",
  );
  const div = cElement("div");
  div.classList.add("summary");
  div.append(playerXCol, drawsCol, playerOCol);
  return div;
}

/**
 *
 * @param {string} label
 * @param {string} className
 * @param {string} labelID
 * @param {string} scoreID
 * @returns {HTMLDivElement}
 * */
function createSummaryColumn(label, className, labelID, scoreID) {
  const l = cElement("span");
  l.textContent = label;
  l.id = labelID;
  const counter = cElement("span");
  counter.textContent = "0";
  counter.id = scoreID;
  const div = cElement("div");
  div.append(l, counter);
  div.classList.add(className);
  return div;
}

function createUI() {
  const root = $("#root");

  const startNewGame = createStartNewGameButton();

  const playerNames = createPlayerNamesDiv();

  const grid = createGrid();

  const summary = createSummaryDiv();

  const firstCol = cElement("div");
  firstCol.classList.add("first-col");

  const mainCol = cElement("div");
  mainCol.classList.add("main-col");
  mainCol.append(startNewGame, grid, summary);

  const lastCol = cElement("div");
  lastCol.classList.add("last-col");
  lastCol.append(playerNames);

  root.append(firstCol, mainCol, lastCol);
}

/**
 *
 * @param {"X" | "O"} symbol
 * @returns {SVGElement}
 */
function getSymbol(symbol) {
  const m = { X: CROSS, O: CIRCLE };
  const wrapper = cElement("div");
  wrapper.innerHTML = m[symbol];
  const svg = wrapper.firstElementChild;
  if (!(svg instanceof SVGElement))
    throw new Error(`Invalid SVG for ${symbol}`);
  svg.classList.add(`symbol-${symbol.toLowerCase()}`);
  return svg;
}

/**
 *
 * @returns {SVGElement}
 */
function getApplySymbol() {
  const wrapper = cElement("div");
  wrapper.innerHTML = APPLY;
  const svg = wrapper.firstElementChild;
  if (!(svg instanceof SVGElement)) throw new Error("Invalid SVG for `apply`");
  svg.classList.add("symbol-apply");
  return svg;
}

/**
 *
 * @param {Board} board
 */
function renderBoard(board) {
  const grid = $("#board");
  grid.replaceChildren();

  for (const [rowI, row] of board.entries()) {
    for (const [colI, col] of row.entries()) {
      const cell = cElement("div");
      cell.classList.add("cell");
      cell.dataset.row = rowI;
      cell.dataset.column = colI;
      if (col === "X" || col === "O") {
        cell.replaceChildren(getSymbol(col));
      }
      grid.append(cell);
    }
  }
}

/**
 *
 * @param {string} text
 */
function setPrimaryButtonText(text) {
  const buttonText = $("#main-button > span");
  if (!buttonText) return;
  buttonText.textContent = text;
}

/**
 *
 * @param {"X" | "O" | "DRAW" } target
 * @returns {HTMLSpanElement}
 */
function getScoreSpan(target) {
  let id;
  if (target === "DRAW") {
    id = "draws-score";
  } else {
    id = `player-${target.toLowerCase()}-score`;
  }
  const scoreSpan = $("#" + id);
  if (!(scoreSpan instanceof HTMLSpanElement))
    throw new Error("#" + id + " is not of type HTMLSpanElement");
  return scoreSpan;
}

/**
 *
 * @param {"X" | "O" | "DRAW" } target
 * @returns {number}
 */
function getScore(target) {
  const scoreSpan = getScoreSpan(target);
  return Number.parseInt(scoreSpan.textContent);
}

/**
 *
 * @param {"X" | "O" | "DRAW" } target
 * @param {number} score
 */
function setScore(target, score) {
  const scoreSpan = getScoreSpan(target);
  scoreSpan.textContent = score;
}

/**
 *
 * @param {"X" | "O" | "DRAW" } winner
 */
function addPointTo(winner) {
  const current = getScore(winner);
  setScore(winner, current + 1);
}

function resetScores() {
  setScore("X", 0);
  setScore("DRAW", 0);
  setScore("O", 0);
}

/**
 *
 * @param {Event} event
 * @param {TicTacToe} ticTacToe
 */
function mainClickHandler(event, ticTacToe) {
  const target = event.target;
  if (!isElement(target)) return;

  const gameStatus = ticTacToe.gameStatus();
  if (gameStatus === "playing") {
    setPrimaryButtonText("Restart");
  } else {
    setPrimaryButtonText("Start new game");
  }

  if (target.matches(".cell")) {
    if (gameStatus === "blocked") return;
    const row = Number.parseInt(target.dataset.row);
    const column = Number.parseInt(target.dataset.column);
    ticTacToe.play(row, column);
    const winner = ticTacToe.winner();
    if (winner) {
      setPrimaryButtonText("Start new game");
      addPointTo(winner);
    } else if (ticTacToe.leftPlays() === 0) {
      setPrimaryButtonText("Start new game");
      addPointTo("DRAW");
    }
  } else if (target.closest("#main-button")) {
    switch (gameStatus) {
      case "playing":
        ticTacToe.resetBoard();
        break;
      case "blocked":
        ticTacToe.resetBoard();
        setPrimaryButtonText("Restart");
        ticTacToe.setStatusPlaying();
        break;
    }
  } else if (target.closest(".apply-input-button")) {
    const button = target.closest(".apply-input-button");
    if (!button) return;
    const targetInput = button.dataset.target;
    if (typeof targetInput !== "string") return;
    applyInputHandler(targetInput);
    return;
  }

  renderBoard(ticTacToe.board());
}

/**
 *
 * @param {string} targetInput
 */
function applyInputHandler(targetInput) {
  const input = document.querySelector(`#${targetInput}`);
  if (!input) return;
  const value = input.value;
  if (typeof value !== "string") return;

  if (input.id !== "player-x-name" && input.id !== "player-o-name") return;

  let symbol = { "player-x-name": "x", "player-o-name": "o" }[input.id];
  const playerLabel = $(`#player-${symbol}-label`);

  if (value === "") {
    playerLabel.textContent = DEFAULT_NAMES[symbol.toUpperCase()];
  } else {
    playerLabel.textContent = value;
  }
}

/**
 *
 * @param {any} element
 * @returns {element is HTMLElement}
 */
function isElement(element) {
  return element instanceof Element;
}

function main() {
  let [playerX, playerO] = ["X", "O"];

  let ticTacToe = createTicTacToe(playerX, playerO);

  createUI();

  renderBoard(ticTacToe.board());

  const root = $("#root");
  root.addEventListener("click", (event) => {
    mainClickHandler(event, ticTacToe);
  });
}

main();
