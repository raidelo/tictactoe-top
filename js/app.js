const EMPTY_CELL = " ";

/** @typedef {string[][]} Board */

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
  };
}

function main() {
  let [player1, player2] = ["X", "O"];

  let ticTacToe = createTicTacToe(player1, player2);
}

main();
