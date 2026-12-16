const gridBoard = document.querySelector('.grid-board');
const size = 240;
const targetFPS = 1 / 240 * 1000;
const startButton = document.getElementById('startButton');
let currentGeneration = [];
let NextGeneration = [];
let gridCells = [];
let generationCount = 1;
let generation1 = document.getElementById('generation1');
let generation2 = document.getElementById('generation2');
let simulationPaused = true;

for (let row = 0; row < size; row++) {
  currentGeneration[row] = [];
  NextGeneration[row] = [];
  gridCells[row] = [];
  for (let col = 0; col < size; col++) {
    let cell = document.createElement('div');
    cell.classList.add('grid-cell');
    cell.id = `cell-${row}-${col}`;
    let isAlive = Math.random() > 0.9 ? 1 : 0;

    currentGeneration[row][col] = isAlive;
    cell.dataset.alive = isAlive === 1 ? 'true' : 'false';
    cell.style.backgroundColor = isAlive === 1 ? 'white' : 'black';
    cell.addEventListener('click', () => {
      if (!simulationPaused) {
        return;
      }
      if (cell.dataset.alive === 'true') {
        cell.dataset.alive = 'false';
        cell.style.backgroundColor = 'black';
        currentGeneration[row][col] = 0;
      }
      else {
        cell.dataset.alive = 'true';
        cell.style.backgroundColor = 'white';
        currentGeneration[row][col] = 1;
      }
    });
    gridBoard.appendChild(cell);
    gridCells[row][col] = cell;
  }
}

function applyNextGeneration() {
  let aliveCount = 0;
  generationCount++;
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (currentGeneration[row][col] === NextGeneration[row][col]) {
        continue;
      }
      let cell = gridCells[row][col];
      if (NextGeneration[row][col] === 1) {
        cell.dataset.alive = 'true';
        cell.style.backgroundColor = 'white';
        aliveCount++;
      } else {
        cell.dataset.alive = 'false';
        cell.style.backgroundColor = 'black';
      }
    }
  }
  currentGeneration = NextGeneration.map(row => row.slice());
  generation1.textContent = `Покоління 1: ${generationCount}`;
  generation2.textContent = `Живих: ${aliveCount}, мертвих: ${size * size - aliveCount}`;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function checkAliveNeighbors(row, col) {
  let aliveNeighbors = 0;
  if (row > 0 && currentGeneration[row - 1][col] === 1) aliveNeighbors++; // Верхня комірка
  if (row < size - 1 && currentGeneration[row + 1][col] === 1) aliveNeighbors++; // Нижня комірка
  if (col > 0 && currentGeneration[row][col - 1] === 1) aliveNeighbors++; // Ліва комірка
  if (col < size - 1 && currentGeneration[row][col + 1] === 1) aliveNeighbors++; // Права комірка

  if (row > 0 && col > 0 && currentGeneration[row - 1][col - 1] === 1) aliveNeighbors++; // Верхня ліва діагональ
  if (row > 0 && col < size - 1 && currentGeneration[row - 1][col + 1] === 1) aliveNeighbors++; // Верхня права діагональ
  if (row < size - 1 && col > 0 && currentGeneration[row + 1][col - 1] === 1) aliveNeighbors++; // Нижня ліва діагональ
  if (row < size - 1 && col < size - 1 && currentGeneration[row + 1][col + 1] === 1) aliveNeighbors++; // Нижня права діагональ
  return aliveNeighbors;
}

async function main() {
  while (true) {
    await sleep(targetFPS);
    if (simulationPaused) {
      continue;
    }
    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        let cell = currentGeneration[row][col];
        let aliveNeighbors = checkAliveNeighbors(row, col);
        if (cell === 1) {
          if (aliveNeighbors < 2 || aliveNeighbors > 3) {
            NextGeneration[row][col] = 0;
          }
          else {
            NextGeneration[row][col] = 1;
          }
        }
        else if (cell === 0) {
          if (aliveNeighbors === 3) {
            NextGeneration[row][col] = 1;
          }
          else {
            NextGeneration[row][col] = 0;
          }
        }
      }
    }
    applyNextGeneration();
  }
}

function toggleSimulation() {
  simulationPaused = !simulationPaused;
  startButton.textContent = simulationPaused ? 'Старт' : 'Пауза';
}

main();

startButton.addEventListener('click', toggleSimulation);