const canvas = document.getElementById("roadCanvas");
const ctx = canvas.getContext("2d");

const lanes = 3;
const roadWidth = 300;
const roadX = (canvas.width - roadWidth) / 2;
const laneWidth = roadWidth / lanes;

const dashLength = 36;
const gapLength = 28;
const patternLength = dashLength + gapLength;
let dashOffset = 0;
const speed = 220; // пікселів за секунду
let lastTime = performance.now();
let distanceTraveled = 0;
const carImg = new Image();
carImg.src = "./images/bmw.png";
let carX = 100;

let npcCars = [];

function spawnNPCCar() {
    const lane = Math.floor(Math.random() * lanes);
    const x = roadX + lane * laneWidth + laneWidth / 2;
    const y = -50;
    const carImg = new Image();
    carImg.src = "./images/bmw.png";
    npcCars.push({ x, y, carImg });
}

function updateNPCCars(dt) {
    for (let i = npcCars.length - 1; i >= 0; i--) {
        const car = npcCars[i];
        if (car.y > canvas.height) {
            npcCars.splice(i, 1);
        }
    }
    if (npcCars.length < 5 && Math.random() < 0.03) {
        spawnNPCCar();
    }

    for (let i = npcCars.length - 1; i >= 0; i--) {
        npcCars[i].y += speed * dt;
    }
}

function drawCar(x, y, carImg) {

    const drawWidth = laneWidth * 0.7;
    const drawHeight = drawWidth * (carImg.naturalHeight / carImg.naturalWidth);

    ctx.drawImage(
        carImg,
        x - drawWidth / 2,
        y - drawHeight / 2,
        drawWidth,
        drawHeight
    );
}

function drawRoad(dt) {
    dashOffset = (dashOffset + speed * dt) % patternLength;

    // 1. Узбіччя / трава
    ctx.fillStyle = "#243b2a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 2. Полотно дороги
    ctx.fillStyle = "#2b2f38";
    ctx.fillRect(roadX, 0, roadWidth, canvas.height);

    // 3. Суцільні крайові лінії
    ctx.strokeStyle = "#e6edf3";
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.moveTo(roadX + 6, 0);
    ctx.lineTo(roadX + 6, canvas.height);
    ctx.moveTo(roadX + roadWidth - 6, 0);
    ctx.lineTo(roadX + roadWidth - 6, canvas.height);
    ctx.stroke();

    // 4. Пунктирні лінії між 3 смугами (2 розділювачі)
    ctx.strokeStyle = "#f2cc60";
    ctx.lineWidth = 3;
    ctx.setLineDash([dashLength, gapLength]);
    ctx.lineDashOffset = -dashOffset;

    for (let i = 1; i < lanes; i++) {
        const x = roadX + i * laneWidth;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }

    ctx.setLineDash([]);
}

function loop(now) {
    const dt = (now - lastTime) / 1000;
    lastTime = now;
    drawRoad(dt);
    drawCar(carX, canvas.height - 50, carImg);
    updateNPCCars(dt);
    npcCars.forEach((car) => {
        drawCar(car.x, car.y, car.carImg);
    });
    npcCars.forEach((car) => {
        if (carX < car.x + laneWidth * 0.7 && carX > car.x - laneWidth * 0.7 && car.y > canvas.height - 50) {
            alert("Ви зіткнулися з іншою машиною!\nВідстань: " + Math.floor(distanceTraveled) + " метрів");
            npcCars = [];
            carX = roadX + roadWidth / 2;
            lastTime = performance.now();
        }
    });
    distanceTraveled += speed * dt;
    ctx.fillStyle = "#ffffff";
    ctx.font = "20px Arial";
    ctx.fillText(`Відстань: ${Math.floor(distanceTraveled)} метрів`, 10, 30);
    requestAnimationFrame(loop);
}

function moveCarLeft() {
    if (carX > 50) {
        carX -= 10;
    }
}

function moveCarRight() {
    if (carX < canvas.width - 50) {
        carX += 10;
    }
}

document.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
        moveCarLeft();
    } else if (event.key === "ArrowRight") {
        moveCarRight();
    }
});

requestAnimationFrame(loop);