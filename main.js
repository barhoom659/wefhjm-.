const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const gridSize = 20;
const worldWidth = 40;
const worldHeight = 30;
let world = Array(worldHeight).fill().map(() => Array(worldWidth).fill('air'));
let selectedType = 'dirt';
let inventory = {
  dirt: 10,
  stone: 10,
  wood: 10,
  leaves: 10,
  grass: 10,
  sand: 10,
  water: 10
};
let player = { x: 10, y: 20, vx: 0, vy: 0 };

const blockColors = {
  air: '#87ceeb',
  dirt: '#8B4513',
  stone: '#808080',
  wood: '#8B4513',
  leaves: '#228B22',
  grass: '#228B22',
  sand: '#F4A460',
  water: '#4169E1'
};

// Generate initial world
for (let y = worldHeight - 5; y < worldHeight; y++) {
  for (let x = 0; x < worldWidth; x++) {
    world[y][x] = 'dirt';
  }
}

document.getElementById('clear').addEventListener('click', clearWorld);
document.getElementById('save').addEventListener('click', saveWorld);
document.getElementById('load').addEventListener('click', loadWorld);

document.querySelectorAll('.slot').forEach(slot => {
  slot.addEventListener('click', () => selectType(slot.dataset.type));
});

updateInventoryUI();

// Create mini 2D views for inventory slots
document.querySelectorAll('.slot').forEach(slot => {
  const canvas = slot.querySelector('canvas');
  const type = slot.dataset.type;
  createMiniView(canvas, type);
});

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = Math.floor((e.clientX - rect.left) / gridSize);
  const y = Math.floor((e.clientY - rect.top) / gridSize);
  if (x >= 0 && x < worldWidth && y >= 0 && y < worldHeight) {
    if (world[y][x] === 'air') {
      if (inventory[selectedType] > 0) {
        world[y][x] = selectedType;
        inventory[selectedType]--;
        updateInventoryUI();
      }
    } else {
      const type = world[y][x];
      inventory[type]++;
      world[y][x] = 'air';
      updateInventoryUI();
    }
    draw();
  }
});

window.addEventListener('keydown', (e) => {
  if (e.key >= '1' && e.key <= '7') {
    const types = Object.keys(blockColors).filter(t => t !== 'air');
    selectType(types[parseInt(e.key) - 1]);
  }
  switch (e.code) {
    case 'ArrowUp': player.vy = -1; break;
    case 'ArrowLeft': player.vx = -1; break;
    case 'ArrowDown': player.vy = 1; break;
    case 'ArrowRight': player.vx = 1; break;
  }
});

window.addEventListener('keyup', (e) => {
  switch (e.code) {
    case 'ArrowUp': case 'ArrowDown': player.vy = 0; break;
    case 'ArrowLeft': case 'ArrowRight': player.vx = 0; break;
  }
});

function selectType(type) {
  selectedType = type;
  document.querySelectorAll('.slot').forEach(slot => slot.classList.remove('active'));
  document.querySelector(`[data-type="${type}"]`).classList.add('active');
}

function clearWorld() {
  world = Array(worldHeight).fill().map(() => Array(worldWidth).fill('air'));
  for (let y = worldHeight - 5; y < worldHeight; y++) {
    for (let x = 0; x < worldWidth; x++) {
      world[y][x] = 'dirt';
    }
  }
  draw();
}

function updateInventoryUI() {
  document.querySelectorAll('.slot').forEach(slot => {
    const type = slot.dataset.type;
    const countEl = slot.querySelector('.count');
    if (countEl) countEl.textContent = inventory[type];
    slot.classList.toggle('disabled', inventory[type] === 0);
  });
}

function createMiniView(canvas, type) {
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = blockColors[type];
  if (type === 'water') {
    ctx.globalAlpha = 0.5;
  }
  ctx.fillRect(0, 0, 50, 50);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#000';
  ctx.strokeRect(0, 0, 50, 50);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let y = 0; y < worldHeight; y++) {
    for (let x = 0; x < worldWidth; x++) {
      const type = world[y][x];
      ctx.fillStyle = blockColors[type];
      if (type === 'water') {
        ctx.globalAlpha = 0.5;
      } else {
        ctx.globalAlpha = 1;
      }
      ctx.fillRect(x * gridSize, y * gridSize, gridSize, gridSize);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#000';
      ctx.strokeRect(x * gridSize, y * gridSize, gridSize, gridSize);
    }
  }
  // Draw player (Steve)
  ctx.fillStyle = '#F5DEB3'; // skin
  ctx.fillRect(player.x * gridSize, player.y * gridSize, gridSize, gridSize);
  ctx.fillStyle = '#0000FF'; // shirt
  ctx.fillRect(player.x * gridSize + 2, player.y * gridSize + 8, gridSize - 4, gridSize - 12);
  ctx.fillStyle = '#000080'; // pants
  ctx.fillRect(player.x * gridSize + 2, player.y * gridSize + 12, gridSize - 4, gridSize - 16);
}

function update() {
  let newX = player.x + player.vx;
  let newY = player.y + player.vy;
  if (newX >= 0 && newX < worldWidth && newY >= 0 && newY < worldHeight && world[Math.floor(newY)][Math.floor(newX)] === 'air') {
    player.x = newX;
    player.y = newY;
  }
}

function saveWorld() {
  localStorage.setItem('minecraftnew', JSON.stringify(world));
  alert('World saved!');
}

function loadWorld() {
  const data = localStorage.getItem('minecraftnew');
  if (data) {
    world = JSON.parse(data);
    draw();
    alert('World loaded!');
  } else {
    alert('No saved world.');
  }
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

gameLoop();