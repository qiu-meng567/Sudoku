// ================= 第一部分：数独生成引擎 =================
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function isValid(board, row, col, num) {
    for (let i = 0; i < 9; i++) {
        if (board[row][i] === num) return false;
        if (board[i][col] === num) return false;
    }
    let startRow = Math.floor(row / 3) * 3;
    let startCol = Math.floor(col / 3) * 3;
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            if (board[startRow + i][startCol + j] === num) return false;
        }
    }
    return true;
}

function generateFullBoard(board) {
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            if (board[row][col] === 0) {
                let nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
                for (let num of nums) {
                    if (isValid(board, row, col, num)) {
                        board[row][col] = num;
                        if (generateFullBoard(board)) return true;
                        board[row][col] = 0;
                    }
                }
                return false;
            }
        }
    }
    return true;
}

function solveSudoku(board, limit = 1) {
    let count = 0;
    function solve() {
        if (count >= limit) return;
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (board[row][col] === 0) {
                    for (let num = 1; num <= 9; num++) {
                        if (isValid(board, row, col, num)) {
                            board[row][col] = num;
                            solve();
                            board[row][col] = 0;
                            if (count >= limit) return;
                        }
                    }
                    return;
                }
            }
        }
        count++;
    }
    solve();
    return count;
}

function generatePuzzle() {
    let fullBoard = Array.from({ length: 9 }, () => Array(9).fill(0));
    generateFullBoard(fullBoard);
    let puzzle = fullBoard.map(row => [...row]);

    let attempts = 45;
    let maxLoops = 500;
    while (attempts > 0 && maxLoops > 0) {
        maxLoops--;
        let row = Math.floor(Math.random() * 9);
        let col = Math.floor(Math.random() * 9);
        if (puzzle[row][col] === 0) continue;

        let backup = puzzle[row][col];
        puzzle[row][col] = 0;

        let testBoard = puzzle.map(r => [...r]);
        if (solveSudoku(testBoard, 2) !== 1) {
            puzzle[row][col] = backup;
        } else {
            attempts--;
        }
    }
    // 返回题目和答案！
    return { puzzle: puzzle, solution: fullBoard };
}

// ================= 第二部分：游戏交互逻辑 =================
const cells = document.querySelectorAll('.cell');
const winModal = document.getElementById('win-modal');
const timerElement = document.getElementById('timer');
const startScreen = document.getElementById('start-screen');
const gameContainer = document.getElementById('game-container');
const startBtn = document.getElementById('start-btn');
const loadingText = document.getElementById('loading');

let selectedCell = null;
let currentPuzzle = null;
let currentSolution = null; 
let seconds = 0;
let timerId = null;
let history = []; // 记录历史操作，用于撤回

function startTimer() {
    clearInterval(timerId); 
    timerElement.textContent = "00:00";
    seconds = 0;
    timerId = setInterval(() => {
        seconds++;
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        timerElement.textContent = `${mins}:${secs}`;
    }, 1000);
}

// 初始化棋盘
function initBoard() {
    cells.forEach(cell => {
        cell.textContent = '';
        cell.className = 'cell';
        cell.style.color = ''; // 清除内联颜色
    });
    selectedCell = null;
    history = []; // 清空历史记录
    winModal.classList.add('hidden');

    for (let i = 0; i < 81; i++) {
        const row = Math.floor(i / 9);
        const col = i % 9;
        const num = currentPuzzle[row][col];
        if (num !== 0) {
            cells[i].textContent = num;
            cells[i].classList.add('fixed');
        }
    }
    loadingText.classList.add('hidden');
    startTimer(); 
}

function startGame() {
    startScreen.classList.add('hidden');
    gameContainer.classList.remove('hidden');
    loadingText.classList.remove('hidden');
    winModal.classList.add('hidden');

    setTimeout(() => {
        const generated = generatePuzzle(); 
        currentPuzzle = generated.puzzle;
        currentSolution = generated.solution;
        initBoard();
    }, 100);
}

startBtn.addEventListener('click', startGame);

// ================= 历史记录与撤回 =================
function saveHistory() {
    // 保存当前棋盘所有格子的文本和颜色状态
    let state = [];
    for (let i = 0; i < 81; i++) {
        state.push({
            text: cells[i].textContent,
            color: cells[i].style.color
        });
    }
    history.push(state);
    if (history.length > 50) history.shift(); // 最多记录 50 步，防止内存溢出
}

function undo() {
    if (history.length === 0) return;
    let lastState = history.pop();
    for (let i = 0; i < 81; i++) {
        cells[i].textContent = lastState[i].text;
        cells[i].style.color = lastState[i].color;
    }
    checkConflicts();
}

document.getElementById('undo-btn').addEventListener('click', undo);

// 快捷键 Ctrl+Z 撤回
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key.toLowerCase() === 'z') {
        undo();
    }
});

// ================= 提示功能 (自动找空格) =================
document.getElementById('hint-btn').addEventListener('click', () => {
    saveHistory(); // 记录历史

    let hintIndex = -1;
    
    // 1. 找一个没填对的格子（包括空格和填错的格子）
    for (let i = 0; i < 81; i++) {
        if (cells[i].classList.contains('fixed')) continue;
        const row = Math.floor(i / 9);
        const col = i % 9;
        if (cells[i].textContent != currentSolution[row][col]) {
            hintIndex = i;
            break;
        }
    }

    // 如果没找到（说明已经全部填对）
    if (hintIndex === -1) {
        alert("棋盘已经填满且全部正确啦！");
        return;
    }

    // 2. 填入正确答案
    const row = Math.floor(hintIndex / 9);
    const col = hintIndex % 9;
    cells[hintIndex].textContent = currentSolution[row][col];
    cells[hintIndex].style.color = '#2980b9'; // 提示数字变蓝

    // 3. 自动选中下一个可以填的格子
    let nextIndex = -1;
    // 从提示的格子往后找
    for (let i = hintIndex + 1; i < 81; i++) {
        if (!cells[i].classList.contains('fixed') && cells[i].textContent != currentSolution[Math.floor(i / 9)][i % 9]) {
            nextIndex = i; break;
        }
    }
    // 如果后面没有了，从头再找一遍
    if (nextIndex === -1) {
        for (let i = 0; i <= hintIndex; i++) {
            if (!cells[i].classList.contains('fixed') && cells[i].textContent != currentSolution[Math.floor(i / 9)][i % 9]) {
                nextIndex = i; break;
            }
        }
    }

    // 选中下一个
    if (nextIndex !== -1) {
        if (selectedCell) selectedCell.classList.remove('selected');
        selectedCell = cells[nextIndex];
        selectedCell.classList.add('selected');
    }

    checkConflicts();
    checkWin();
});

// ================= 退出与重开 =================
function goHome() {
    clearInterval(timerId); 
    winModal.classList.add('hidden'); 
    gameContainer.classList.add('hidden'); 
    startScreen.classList.remove('hidden'); 
}
document.getElementById('exit-btn').addEventListener('click', goHome);

document.getElementById('restart-btn').addEventListener('click', () => {
    if (confirm("确定要重新开始（换一道新题）吗？")) { startGame(); }
});

document.getElementById('play-again-btn').addEventListener('click', () => { startGame(); });
document.getElementById('back-home-btn').addEventListener('click', goHome);


// ================= 核心填数逻辑 =================
function fillNumber(value) {
    if (!selectedCell) return;
    saveHistory(); // 每次输入前记录历史

    selectedCell.textContent = value === 'erase' ? '' : value;
    selectedCell.style.color = ''; 
    
    checkConflicts(); 
    checkWin(); 
}

function checkConflicts() {
    cells.forEach(cell => {
        cell.classList.remove('error');
        if (cell.textContent !== '') cell.style.color = cell.style.color === 'rgb(41, 128, 185)' ? cell.style.color : ''; 
    });
    
    let hasError = false;
    for (let i = 0; i < 81; i++) {
        const val1 = cells[i].textContent;
        if (!val1) continue;
        const row1 = Math.floor(i / 9);
        const col1 = i % 9;
        for (let j = i + 1; j < 81; j++) {
            const val2 = cells[j].textContent;
            if (val1 !== val2) continue;
            const row2 = Math.floor(j / 9);
            const col2 = j % 9;
            const sameRow = (row1 === row2);
            const sameCol = (col1 === col2);
            const sameBox = (Math.floor(row1 / 3) === Math.floor(row2 / 3)) && (Math.floor(col1 / 3) === Math.floor(col2 / 3));
            if (sameRow || sameCol || sameBox) {
                cells[i].classList.add('error');
                cells[j].classList.add('error');
                hasError = true;
            }
        }
    }
    return hasError;
}

function checkWin() {
    for (let i = 0; i < 81; i++) {
        if (cells[i].textContent === '') return;
    }
    if (!checkConflicts()) {
        clearInterval(timerId); 
        winModal.classList.remove('hidden');
    }
}

// 事件绑定
cells.forEach(cell => {
    cell.addEventListener('click', () => {
        if (cell.classList.contains('fixed')) return;
        if (selectedCell) selectedCell.classList.remove('selected');
        selectedCell = cell;
        selectedCell.classList.add('selected');
    });
});

document.querySelectorAll('.number-pad button').forEach(btn => {
    btn.addEventListener('click', () => {
        if (btn.hasAttribute('data-num')) fillNumber(btn.getAttribute('data-num'));
        else fillNumber('erase');
    });
});

document.addEventListener('keydown', (event) => {
    // 如果正在按 Ctrl+Z 撤回，就不触发数字输入
    if (event.ctrlKey || event.metaKey) return; 
    
    if (!selectedCell) return;
    if (event.key >= '1' && event.key <= '9') fillNumber(event.key);
    if (event.key === 'Backspace' || event.key === 'Delete') fillNumber('erase');
});