const EMPTY_CELL = " ";

const DEFAULT_PLAYER_X_NAME = "Player X";
const DEFAULT_PLAYER_O_NAME = "Player O";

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

/** @typedef {string[][]} Board */
/** @typedef {{
 * currentTurn: () => string,
 * play: (row: number, column: number) => undefined,
 * showBoard: () => string,
 * board: () => string[][],
 * playerX: () => string,
 * playerO: () => string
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
 * @param {string} playerX
 * @param {string} playerO
 * @returns {TicTacToe}
 */
function createTicTacToe(playerX, playerO) {
  let board = getEmptyBoard(" ");
  let currentTurn = playerX;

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
        throw "Cell already played";
      }
      board[row][column] = currentTurn;
      currentTurn = currentTurn === playerX ? playerO : playerX;
    },
    board() {
      return board;
    },
    playerX() {
      return playerX;
    },
    playerO() {
      return playerO;
    },
  };
}

/**
 *
 * @param {string} selector
 */
function $(selector) {
  const node = document.querySelector(selector);
  if (!node) throw `Element with selector \`${selector}\` not found`;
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
  const div = cElement("div");
  div.append(symbol, input);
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
  playerX = DEFAULT_PLAYER_X_NAME,
  playerO = DEFAULT_PLAYER_O_NAME,
) {
  const playerXCol = createSummaryColumn(playerX, "player-x-summary");
  const drawsCol = createSummaryColumn("Draws", "draws-summary");
  const playerOCol = createSummaryColumn(playerO, "player-o-summary");
  const div = cElement("div");
  div.classList.add("summary");
  div.append(playerXCol, drawsCol, playerOCol);
  return div;
}

/**
 *
 * @param {string} label
 * @param {string} className
 * @returns {HTMLDivElement}
 * */
function createSummaryColumn(label, className) {
  const l = cElement("span");
  l.textContent = label;
  const counter = cElement("span");
  counter.textContent = "0";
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
 * @param {Event} event
 * @param {TicTacToe} ticTacToe
 */
function mainClickHandler(event, ticTacToe) {
  const target = event.target;
  if (!isHTMLElement(target)) return;

  if (target.matches(".cell")) {
    const row = Number.parseInt(target.dataset.row);
    const column = Number.parseInt(target.dataset.column);
    ticTacToe.play(row, column);
    renderBoard(ticTacToe.board());
  }
}

/**
 *
 * @param {any} element
 * @returns {element is HTMLElement}
 */
function isHTMLElement(element) {
  return element instanceof HTMLElement;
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
