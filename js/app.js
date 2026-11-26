const EMPTY_CELL = " ";

const CROSS = `
<svg width="100" height="100" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
  <line x1="9" y1="9" x2="23" y2="23" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>
  <line x1="23" y1="9" x2="9" y2="23" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>
</svg>
`;

const CIRCLE = `
<svg width="100" height="100" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
  <circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>
</svg>
`;

/** @typedef {string[][]} Board */
/** @typedef {{
 * currentTurn: () => string,
 * play: (row: number, column: number) => undefined,
 * showBoard: () => string,
 * board: () => string[][],
 * player1: () => string,
 * player2: () => string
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
 * @param {string} player1
 * @param {string} player2
 * @returns {TicTacToe}
 */
function createTicTacToe(player1, player2) {
  let board = getEmptyBoard(" ");
  let currentTurn = player1;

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
      currentTurn = currentTurn === player1 ? player2 : player1;
    },
    board() {
      return board;
    },
    player1() {
      return player1;
    },
    player2() {
      return player2;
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
  const player1Row = createPlayerNameRow("Player 1", "X");
  player1Row.classList.add("player-name-row");
  const player2Row = createPlayerNameRow("Player 2", "O");
  player2Row.classList.add("player-name-row");
  const div = cElement("div");
  div.classList.add("player-names");
  div.append(player1Row, player2Row);
  return div;
}

/**
 *
 * @param {string} playerLabel
 * @param {string} playerSymbol
 * @returns {HTMLDivElement}
 */
function createPlayerNameRow(playerLabel, playerSymbol) {
  const label = cElement("span");
  label.textContent = playerLabel;
  const input = cElement("input");
  input.type = "text";
  const symbol = cElement("span");
  symbol.textContent = playerSymbol;
  const div = cElement("div");
  div.append(label, input, symbol);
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
 * @param {string} player1
 * @param {string} player2
 * @returns {HTMLDivElement}
 */
function createSummaryDiv(player1 = "Player 1", player2 = "Player 2") {
  const player1Col = createCol(player1);
  player1Col.classList.add("player1-summary");
  const drawsCol = createCol("Draws");
  drawsCol.classList.add("draws-summary");
  const player2Col = createCol(player2);
  player2Col.classList.add("player2-summary");

  const div = cElement("div");
  div.classList.add("summary");
  div.append(player1Col, drawsCol, player2Col);
  return div;
}

/**
 *
 * @param {string} label
 * @returns {HTMLDivElement}
 * */
function createCol(label) {
  const l = cElement("span");
  l.textContent = label;
  const counter = cElement("span");
  counter.textContent = "0";
  const div = cElement("div");
  div.append(l, counter);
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
  let [player1, player2] = ["X", "O"];

  let ticTacToe = createTicTacToe(player1, player2);

  createUI();

  renderBoard(ticTacToe.board());

  const root = $("#root");
  root.addEventListener("click", (event) => {
    mainClickHandler(event, ticTacToe);
  });
}

main();
