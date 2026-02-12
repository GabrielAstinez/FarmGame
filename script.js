let coins = 0;

let gameData = {
  species: {},
  animals: [],
  unlocked: { 2: false, 3: false },
};

const costs = { 2: 100, 3: 400 };

const coinsDisplay = document.getElementById("coinsDisplay");
const speciesList = document.getElementById("speciesList");

document.getElementById("createBtn").onclick = createAnimal;
document.getElementById("resetBtn").onclick = resetGame;
document.getElementById("cage2").onclick = () => unlockCage(2);
document.getElementById("cage3").onclick = () => unlockCage(3);

loadGame();
renderAll();
updateCoins();

/* ================= CREAR ================= */

function createAnimal() {
  const name = animalName.value.trim();
  const img = animalImg.value.trim();
  if (!name || !img) return;

  if (!gameData.species[name]) {
    gameData.species[name] = {
      level: 1,
      coinAmount: 1,
      coinRate: 4000,

      amountLevel: 1,
      rateLevel: 1,

      amountCost: 10,
      rateCost: 5,
    };
  }

  const animalObj = {
    name,
    img,
    cage: 1,
  };

  gameData.animals.push(animalObj);
  spawnAnimal(animalObj);

  saveGame();
  renderUpgrades();
}

/* ================= SPAWN ================= */

function spawnAnimal(data) {
  const cage = document.getElementById("cage" + data.cage);

  const div = document.createElement("div");
  div.className = "animal";
  div.innerHTML = `<img src="${data.img}">`;

  cage.appendChild(div);

  randomPosition(div, cage);
  addMovement(div);
  enableDrag(div, data);
  startCoinGeneration(div, data.name);
}

/* ================= MOVIMIENTO ================= */

function addMovement(el) {
  let angle = 0;
  let direction = 1;
  let moving = true;

  setInterval(() => {
    if (Math.random() < 0.2) moving = !moving;

    if (moving) {
      angle += direction * 2;
      if (angle > 20 || angle < -20) direction *= -1;
      el.style.transform = `rotate(${angle}deg)`;
    }
  }, 100);
}

/* ================= MONEDAS ================= */

function startCoinGeneration(el, name) {
  setInterval(() => {
    const sp = gameData.species[name];
    coins += sp.coinAmount;
    updateCoins();
    saveGame();

    const coin = document.createElement("div");
    coin.className = "coinDrop";
    coin.innerText = `+${sp.coinAmount}`;
    el.appendChild(coin);
    setTimeout(() => coin.remove(), 1000);
  }, gameData.species[name].coinRate);
}

function updateCoins() {
  coinsDisplay.innerText = "💰 " + Math.floor(coins);
}

/* ================= DRAG ================= */

function enableDrag(el, data) {
  let offsetX, offsetY;

  el.onmousedown = (e) => {
    el.classList.add("dragging");
    offsetX = e.offsetX;
    offsetY = e.offsetY;

    document.onmousemove = move;
    document.onmouseup = stop;
  };

  function move(e) {
    el.style.position = "fixed";
    el.style.left = e.clientX - offsetX + "px";
    el.style.top = e.clientY - offsetY + "px";
  }

  function stop() {
    el.classList.remove("dragging");
    document.onmousemove = null;
    document.onmouseup = null;

    document.querySelectorAll(".cage:not(.locked)").forEach((c) => {
      const rect = c.getBoundingClientRect();
      const aRect = el.getBoundingClientRect();

      if (
        aRect.left > rect.left &&
        aRect.right < rect.right &&
        aRect.top > rect.top &&
        aRect.bottom < rect.bottom
      ) {
        data.cage = parseInt(c.id.replace("cage", ""));
        c.appendChild(el);
        el.style.position = "absolute";
        randomPosition(el, c);
        saveGame();
      }
    });
  }
}

/* ================= UTIL ================= */

function randomPosition(el, cage) {
  const x = Math.random() * (cage.clientWidth - 75);
  const y = Math.random() * (cage.clientHeight - 75);
  el.style.left = x + "px";
  el.style.top = y + "px";
}

/* ================= DESBLOQUEO ================= */

function unlockCage(n) {
  if (gameData.unlocked[n]) return;
  if (coins >= costs[n]) {
    coins -= costs[n];
    gameData.unlocked[n] = true;

    const cage = document.getElementById("cage" + n);
    cage.classList.remove("locked");
    cage.innerHTML = "";

    updateCoins();
    saveGame();
  }
}

/* ================= MEJORAS INDEPENDIENTES ================= */

function renderUpgrades() {
  speciesList.innerHTML = "";

  for (let name in gameData.species) {
    const sp = gameData.species[name];

    const card = document.createElement("div");
    card.className = "speciesCard";

    card.innerHTML = `
            <b>${name}</b><br>
            🪙 Cantidad: ${sp.coinAmount} (Nivel ${sp.amountLevel})<br>
            ⏱ Tiempo: ${(sp.coinRate / 1000).toFixed(2)}s (Nivel ${sp.rateLevel})<br><br>

            <button class="btn upBtn" onclick="upgradeAmount('${name}')">
                Mejorar cantidad (${Math.floor(sp.amountCost)})
            </button>

            <button class="btn upBtn" onclick="upgradeRate('${name}')">
                Mejorar velocidad (${Math.floor(sp.rateCost)})
            </button>
        `;

    speciesList.appendChild(card);
  }
}

function upgradeAmount(name) {
  const sp = gameData.species[name];
  if (coins < sp.amountCost) return;

  coins -= sp.amountCost;

  sp.coinAmount += 1;
  sp.amountLevel += 1;

  sp.amountCost *= 1.3;

  updateCoins();
  renderUpgrades();
  saveGame();
}

function upgradeRate(name) {
  const sp = gameData.species[name];
  if (coins < sp.rateCost) return;

  coins -= sp.rateCost;

  sp.coinRate *= 0.9;
  sp.rateLevel += 1;

  sp.rateCost *= 1.3;

  updateCoins();
  renderUpgrades();
  saveGame();
}

/* ================= RENDER ================= */

function renderAll() {
  if (gameData.unlocked[2]) {
    const c2 = document.getElementById("cage2");
    c2.classList.remove("locked");
    c2.innerHTML = "";
  }
  if (gameData.unlocked[3]) {
    const c3 = document.getElementById("cage3");
    c3.classList.remove("locked");
    c3.innerHTML = "";
  }

  gameData.animals.forEach((a) => spawnAnimal(a));
  renderUpgrades();
}

/* ================= SAVE / LOAD ================= */

function saveGame() {
  localStorage.setItem("zooSave", JSON.stringify({ coins, gameData }));
}

function loadGame() {
  const save = localStorage.getItem("zooSave");
  if (save) {
    const data = JSON.parse(save);
    coins = data.coins;
    gameData = data.gameData;
  }
}

/* ================= RESET ================= */

function resetGame() {
  localStorage.clear();
  location.reload();
}
