
const chess = new Chess();

const board = document.getElementById("board");
const turnText = document.getElementById("turn");
const statusText = document.getElementById("status");

let selectedSquare = null;
let possibleMoves = [];

const pieces = {
    w: {
        k: "♔",
        q: "♕",
        r: "♖",
        b: "♗",
        n: "♘",
        p: "♙"
    },
    b: {
        k: "♚",
        q: "♛",
        r: "♜",
        b: "♝",
        n: "♞",
        p: "♟"
    }
};

function drawBoard() {
    board.innerHTML = "";

    const files = ["a","b","c","d","e","f","g","h"];

    for (let row = 8; row >= 1; row--) {
        for (let col = 0; col < 8; col++) {

            const squareName = files[col] + row;

            const square = document.createElement("div");

            square.classList.add("square");

            if ((row + col) % 2 === 0) {
                square.classList.add("light");
            } else {
                square.classList.add("dark");
            }

            const piece = chess.get(squareName);

            if (piece) {
                const pieceElement = document.createElement("span");

                pieceElement.classList.add("piece");

                pieceElement.textContent =
                    pieces[piece.color][piece.type];

                square.appendChild(pieceElement);
            }

            if (selectedSquare === squareName) {
                square.classList.add("selected");
            }

            if (possibleMoves.some(move => move.to === squareName)) {
                const capture = chess.get(squareName);

                square.classList.add(
                    capture ? "capture" : "possible"
                );
            }

            square.addEventListener("click", () => {
                handleSquareClick(squareName);
            });

            board.appendChild(square);
        }
    }

    updateGameStatus();
}

function handleSquareClick(squareName) {

    const piece = chess.get(squareName);

    // Select a piece
    if (selectedSquare === null) {

        if (piece && piece.color === chess.turn()) {

            selectedSquare = squareName;

            possibleMoves = chess.moves({
                square: squareName,
                verbose: true
            });

            drawBoard();
        }

        return;
    }

    // Select another friendly piece
    if (piece && piece.color === chess.turn()) {

        selectedSquare = squareName;

        possibleMoves = chess.moves({
            square: squareName,
            verbose: true
        });

        drawBoard();
        return;
    }

    // Check if the move is legal
    const move = possibleMoves.find(
        m => m.to === squareName
    );

    if (move) {

        let promotion = "q";

        if (move.flags.includes("p")) {

            const choice = prompt(
                "Promote your pawn to: q (Queen), r (Rook), b (Bishop), n (Knight)",
                "q"
            );

            if (choice === null) {
                selectedSquare = null;
                possibleMoves = [];
                drawBoard();
                return;
            }

            promotion = choice.toLowerCase();

            if (!["q", "r", "b", "n"].includes(promotion)) {
                promotion = "q";
            }
        }

        chess.move({
            from: selectedSquare,
            to: squareName,
            promotion: promotion
        });

    } else if (!piece) {

        selectedSquare = null;
        possibleMoves = [];
        drawBoard();
        return;
    }

    selectedSquare = null;
    possibleMoves = [];

    drawBoard();
}

function updateGameStatus() {

    if (chess.in_checkmate()) {

        turnText.textContent = "Game Over!";
        statusText.textContent =
            (chess.turn() === "w" ? "Black" : "White") +
            " wins by checkmate!";

    } else if (chess.in_stalemate()) {

        turnText.textContent = "Draw!";
        statusText.textContent = "Stalemate!";

    } else if (chess.in_draw()) {

        turnText.textContent = "Draw!";
        statusText.textContent = "The game is a draw.";

    } else {

        turnText.textContent =
            chess.turn() === "w" ? "White's Turn" : "Black's Turn";

        statusText.textContent = chess.in_check()
            ? "Check! The king is under attack."
            : "Choose a piece to move.";
    }
}

function undoMove() {

    chess.undo();

    selectedSquare = null;
    possibleMoves = [];

    drawBoard();
}

function restartGame() {

    chess.reset();

    selectedSquare = null;
    possibleMoves = [];

    drawBoard();
}

// Start the game
drawBoard();
