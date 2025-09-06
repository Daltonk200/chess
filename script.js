const boardElement = document.getElementById('board');
const turnIndicator = document.getElementById('turn-indicator');

let currentPlayer = 'white';
let draggedPiece = null;
let draggedFrom = null;

// Unicode pieces
const pieces = {
    'wK': '♔', 'wQ': '♕', 'wR': '♖', 'wB': '♗', 'wN': '♘', 'wP': '♙',
    'bK': '♚', 'bQ': '♛', 'bR': '♜', 'bB': '♝', 'bN': '♞', 'bP': '♟'
};

// Initial board setup
let board = [
    ['bR', 'bN', 'bB', 'bQ', 'bK', 'bB', 'bN', 'bR'],
    ['bP', 'bP', 'bP', 'bP', 'bP', 'bP', 'bP', 'bP'],
    ['', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
    ['wP', 'wP', 'wP', 'wP', 'wP', 'wP', 'wP', 'wP'],
    ['wR', 'wN', 'wB', 'wQ', 'wK', 'wB', 'wN', 'wR']
];

// Generate board
function generateBoard() {
    boardElement.innerHTML = '';
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const square = document.createElement('div');
            square.classList.add('square');
            square.classList.add((row + col) % 2 === 0 ? 'white' : 'black');
            square.dataset.row = row;
            square.dataset.col = col;
            square.id = `square-${row}-${col}`;

            const piece = board[row][col];
            if (piece) {
                const pieceElement = document.createElement('div');
                pieceElement.classList.add('piece');
                pieceElement.textContent = pieces[piece];
                pieceElement.draggable = true;
                pieceElement.dataset.piece = piece;
                pieceElement.dataset.row = row;
                pieceElement.dataset.col = col;
                square.appendChild(pieceElement);
            }

            square.addEventListener('dragover', handleDragOver);
            square.addEventListener('drop', handleDrop);
            boardElement.appendChild(square);
        }
    }
}

// Drag and drop handlers
function handleDragStart(e) {
    draggedPiece = e.target;
    draggedFrom = { row: parseInt(e.target.dataset.row), col: parseInt(e.target.dataset.col) };
    e.target.classList.add('dragging');
    highlightMoves(draggedFrom);
}

function handleDragEnd(e) {
    e.target.classList.remove('dragging');
    clearHighlights();
}

function handleDragOver(e) {
    e.preventDefault();
}

function handleDrop(e) {
    e.preventDefault();
    const targetSquare = e.target.closest('.square');
    if (!targetSquare) return;

    const to = { row: parseInt(targetSquare.dataset.row), col: parseInt(targetSquare.dataset.col) };

    if (isValidMove(draggedFrom, to)) {
        movePiece(draggedFrom, to);
        playSound();
        switchTurn();
    }
}

// Validation
function isValidMove(from, to) {
    const piece = board[from.row][from.col];
    if (!piece) return false;
    if (piece[0] !== currentPlayer[0]) return false; // Not your piece
    if (board[to.row][to.col] && board[to.row][to.col][0] === piece[0]) return false; // Can't land on own piece

    const type = piece[1];
    const dRow = to.row - from.row;
    const dCol = to.col - from.col;

    if (type === 'P') {
        const direction = piece[0] === 'w' ? -1 : 1;
        if (dCol === 0 && dRow === direction && !board[to.row][to.col]) return true; // Forward move
        if (Math.abs(dCol) === 1 && dRow === direction && board[to.row][to.col] && board[to.row][to.col][0] !== piece[0]) return true; // Capture
    } else {
        // Simple: move to adjacent square if empty or enemy
        if (Math.abs(dRow) <= 1 && Math.abs(dCol) <= 1 && (dRow !== 0 || dCol !== 0)) return true;
    }
    return false;
}

// Move piece
function movePiece(from, to) {
    board[to.row][to.col] = board[from.row][from.col];
    board[from.row][from.col] = '';
    generateBoard();
}

// Highlight moves
function highlightMoves(from) {
    const piece = board[from.row][from.col];
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            if (isValidMove(from, {row: r, col: c})) {
                document.getElementById(`square-${r}-${c}`).classList.add('highlight');
            }
        }
    }
    document.getElementById(`square-${from.row}-${from.col}`).classList.add('selected');
}

function clearHighlights() {
    document.querySelectorAll('.highlight').forEach(el => el.classList.remove('highlight'));
    document.querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
}

function playSound() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    oscillator.type = 'square';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.2);
}

// Turn logic
function switchTurn() {
    currentPlayer = currentPlayer === 'white' ? 'black' : 'white';
    turnIndicator.textContent = `${currentPlayer.charAt(0).toUpperCase() + currentPlayer.slice(1)}'s turn`;
}

// Initialize
generateBoard();
document.addEventListener('dragstart', (e) => {
    if (e.target.classList.contains('piece')) {
        handleDragStart(e);
    }
});
document.addEventListener('dragend', (e) => {
    if (e.target.classList.contains('piece')) {
        handleDragEnd(e);
    }
});