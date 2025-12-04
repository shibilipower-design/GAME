const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const gameOverElement = document.getElementById('gameOver');

let gameState = 'playing';
let score = 0;
let speed = 12;
let trafficMode = false;

const trafficLight = {
    state: 'green',
    timer: 0,
    duration: { green: 5000, yellow: 2000, red: 4000 },
    y: 50
};

const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 120,
    width: 50,
    height: 80,
    speed: 20,
    boostSpeed: 40,
    color: '#00ffff'
};

const obstacles = [];
const roadLines = [];

const keys = {
    left: false,
    right: false,
    shift: false
};

const trafficCars = [];

// Initialize road lines for multiple lanes
for (let i = 0; i < 8; i++) {
    roadLines.push({
        x: 195,
        y: i * 100,
        width: 10,
        height: 50
    });
    roadLines.push({
        x: 395,
        y: i * 100,
        width: 10,
        height: 50
    });
    roadLines.push({
        x: 595,
        y: i * 100,
        width: 10,
        height: 50
    });
}

function drawPlayer() {
    // Car body with neon glow
    ctx.shadowBlur = 15;
    ctx.shadowColor = player.color;
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);
    ctx.shadowBlur = 0;
    
    ctx.fillStyle = '#222';
    ctx.fillRect(player.x + 10, player.y + 10, 30, 30);
    ctx.fillStyle = '#000';
    ctx.fillRect(player.x + 5, player.y + 60, 15, 15);
    ctx.fillRect(player.x + 30, player.y + 60, 15, 15);
}

function drawObstacle(obs) {
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff1493';
    ctx.fillStyle = '#ff1493';
    ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
    ctx.shadowBlur = 0;
    
    ctx.fillStyle = '#440022';
    ctx.fillRect(obs.x + 10, obs.y + 10, 30, 30);
}

function drawTrafficLight() {
    // Traffic light pole on left side
    ctx.fillStyle = '#333';
    ctx.fillRect(75, trafficLight.y, 10, 80);
    
    // Traffic light box
    ctx.fillStyle = '#222';
    ctx.fillRect(60, trafficLight.y, 40, 80);
    
    // Red light
    ctx.fillStyle = trafficLight.state === 'red' ? '#ff0000' : '#440000';
    ctx.shadowBlur = trafficLight.state === 'red' ? 20 : 0;
    ctx.shadowColor = '#ff0000';
    ctx.beginPath();
    ctx.arc(80, trafficLight.y + 15, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Yellow light
    ctx.fillStyle = trafficLight.state === 'yellow' ? '#ffff00' : '#444400';
    ctx.shadowBlur = trafficLight.state === 'yellow' ? 20 : 0;
    ctx.shadowColor = '#ffff00';
    ctx.beginPath();
    ctx.arc(80, trafficLight.y + 40, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Green light
    ctx.fillStyle = trafficLight.state === 'green' ? '#00ff00' : '#004400';
    ctx.shadowBlur = trafficLight.state === 'green' ? 20 : 0;
    ctx.shadowColor = '#00ff00';
    ctx.beginPath();
    ctx.arc(80, trafficLight.y + 65, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Traffic light pole on right side
    ctx.fillStyle = '#333';
    ctx.fillRect(715, trafficLight.y, 10, 80);
    
    // Traffic light box
    ctx.fillStyle = '#222';
    ctx.fillRect(700, trafficLight.y, 40, 80);
    
    // Red light
    ctx.fillStyle = trafficLight.state === 'red' ? '#ff0000' : '#440000';
    ctx.shadowBlur = trafficLight.state === 'red' ? 20 : 0;
    ctx.shadowColor = '#ff0000';
    ctx.beginPath();
    ctx.arc(720, trafficLight.y + 15, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Yellow light
    ctx.fillStyle = trafficLight.state === 'yellow' ? '#ffff00' : '#444400';
    ctx.shadowBlur = trafficLight.state === 'yellow' ? 20 : 0;
    ctx.shadowColor = '#ffff00';
    ctx.beginPath();
    ctx.arc(720, trafficLight.y + 40, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Green light
    ctx.fillStyle = trafficLight.state === 'green' ? '#00ff00' : '#004400';
    ctx.shadowBlur = trafficLight.state === 'green' ? 20 : 0;
    ctx.shadowColor = '#00ff00';
    ctx.beginPath();
    ctx.arc(720, trafficLight.y + 65, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
}

function updateTrafficLight() {
    trafficLight.timer += 16;
    
    if (trafficLight.state === 'green' && trafficLight.timer >= trafficLight.duration.green) {
        trafficLight.state = 'yellow';
        trafficLight.timer = 0;
    } else if (trafficLight.state === 'yellow' && trafficLight.timer >= trafficLight.duration.yellow) {
        trafficLight.state = 'red';
        trafficLight.timer = 0;
    } else if (trafficLight.state === 'red' && trafficLight.timer >= trafficLight.duration.red) {
        trafficLight.state = 'green';
        trafficLight.timer = 0;
    }
}

function drawBuildings() {
    // Left side buildings
    ctx.fillStyle = '#1a1a2e';
    for (let i = 0; i < 4; i++) {
        const y = (i * 200 - (score % 200)) % 800;
        ctx.fillRect(0, y, 90, 180);
        ctx.fillStyle = '#ffd700';
        for (let w = 0; w < 3; w++) {
            for (let h = 0; h < 6; h++) {
                ctx.fillRect(10 + w * 25, y + 20 + h * 25, 15, 15);
            }
        }
        ctx.fillStyle = '#1a1a2e';
    }
    
    // Right side buildings
    for (let i = 0; i < 4; i++) {
        const y = (i * 200 - (score % 200)) % 800;
        ctx.fillRect(710, y, 90, 180);
        ctx.fillStyle = '#ff1493';
        for (let w = 0; w < 3; w++) {
            for (let h = 0; h < 6; h++) {
                ctx.fillRect(720 + w * 25, y + 20 + h * 25, 15, 15);
            }
        }
        ctx.fillStyle = '#1a1a2e';
    }
    
    // Draw highway edges
    ctx.fillStyle = '#333';
    ctx.fillRect(90, 0, 10, canvas.height);
    ctx.fillRect(700, 0, 10, canvas.height);
}

function drawRoadLines() {
    ctx.fillStyle = '#ffff00';
    roadLines.forEach(line => {
        ctx.fillRect(line.x, line.y, line.width, line.height);
    });
}

function updateRoadLines() {
    roadLines.forEach(line => {
        line.y += speed;
        if (line.y > canvas.height) {
            line.y = -50;
        }
    });
}

function createObstacle() {
    const lanes = [120, 220, 320, 420, 520, 620];
    const x = lanes[Math.floor(Math.random() * lanes.length)];
    obstacles.push({
        x: x,
        y: -80,
        width: 50,
        height: 80
    });
}

function createTrafficCar() {
    const lanes = [120, 220, 320, 420, 520, 620];
    const x = lanes[Math.floor(Math.random() * lanes.length)];
    const colors = ['#ffff00', '#ff8800', '#00ff00', '#ffffff', '#8800ff'];
    trafficCars.push({
        x: x,
        y: -80,
        width: 50,
        height: 80,
        speed: Math.random() * 8 + 5,
        color: colors[Math.floor(Math.random() * colors.length)]
    });
}

function drawTrafficCar(car) {
    ctx.shadowBlur = 10;
    ctx.shadowColor = car.color;
    ctx.fillStyle = car.color;
    ctx.fillRect(car.x, car.y, car.width, car.height);
    ctx.shadowBlur = 0;
    
    ctx.fillStyle = '#222';
    ctx.fillRect(car.x + 10, car.y + 10, 30, 30);
}

function updateTrafficCars() {
    trafficCars.forEach((car, index) => {
        // Stop cars at red light
        if (trafficLight.state === 'red' && car.y < 150 && car.y > -80) {
            car.y = Math.min(car.y + car.speed * 0.3, 150);
        } else if (trafficLight.state === 'yellow' && car.y < 150 && car.y > 100) {
            car.y += car.speed * 0.5;
        } else {
            car.y += car.speed;
        }
        
        if (car.y > canvas.height) {
            trafficCars.splice(index, 1);
            score += 5;
            scoreElement.textContent = `Score: ${score} | Mode: ${trafficMode ? 'TRAFFIC' : 'NORMAL'}`;
        }
    });
}

function checkTrafficCollision() {
    for (let car of trafficCars) {
        if (player.x < car.x + car.width &&
            player.x + player.width > car.x &&
            player.y < car.y + car.height &&
            player.y + player.height > car.y) {
            return true;
        }
    }
    return false;
}

function updateObstacles() {
    obstacles.forEach((obs, index) => {
        obs.y += speed;
        if (obs.y > canvas.height) {
            obstacles.splice(index, 1);
            score += 10;
            scoreElement.textContent = `Score: ${score}`;
            
            if (score % 50 === 0) {
                speed += 2;
            }
        }
    });
}

function checkCollision() {
    for (let obs of obstacles) {
        if (player.x < obs.x + obs.width &&
            player.x + player.width > obs.x &&
            player.y < obs.y + obs.height &&
            player.y + player.height > obs.y) {
            return true;
        }
    }
    return false;
}

function updatePlayer() {
    const currentSpeed = keys.shift ? player.boostSpeed : player.speed;
    if (keys.left && player.x > 100) {
        player.x -= currentSpeed;
    }
    if (keys.right && player.x + player.width < 700) {
        player.x += currentSpeed;
    }
}

function gameLoop() {
    if (gameState !== 'playing') return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawBuildings();
    drawRoadLines();
    updateRoadLines();
    
    updateTrafficLight();
    drawTrafficLight();
    
    updatePlayer();
    drawPlayer();
    
    if (trafficMode) {
        updateTrafficCars();
        trafficCars.forEach(drawTrafficCar);
        if (checkTrafficCollision()) {
            gameState = 'gameOver';
            gameOverElement.style.display = 'block';
            return;
        }
    } else {
        updateObstacles();
        obstacles.forEach(drawObstacle);
        if (checkCollision()) {
            gameState = 'gameOver';
            gameOverElement.style.display = 'block';
            return;
        }
    }
    
    requestAnimationFrame(gameLoop);
}

function resetGame() {
    gameState = 'playing';
    score = 0;
    speed = 12;
    obstacles.length = 0;
    trafficCars.length = 0;
    player.x = canvas.width / 2 - 25;
    trafficLight.state = 'green';
    trafficLight.timer = 0;
    scoreElement.textContent = `Score: 0 | Mode: ${trafficMode ? 'TRAFFIC' : 'NORMAL'}`;
    gameOverElement.style.display = 'none';
    gameLoop();
}

document.addEventListener('keydown', (e) => {
    const isArrows = settings.controls === 'arrows';
    
    if ((isArrows && e.key === 'ArrowLeft') || (!isArrows && (e.key === 'a' || e.key === 'A'))) {
        keys.left = true;
    }
    if ((isArrows && e.key === 'ArrowRight') || (!isArrows && (e.key === 'd' || e.key === 'D'))) {
        keys.right = true;
    }
    if (e.key === 'Shift') keys.shift = true;
    if (e.key === 't' || e.key === 'T') {
        trafficMode = !trafficMode;
        obstacles.length = 0;
        trafficCars.length = 0;
        scoreElement.textContent = `Score: ${score} | Mode: ${trafficMode ? 'TRAFFIC' : 'NORMAL'}`;
    }
    if (e.key === 'Escape') {
        showScreen('home');
    }
    if (e.key === ' ' && gameState === 'gameOver') {
        e.preventDefault();
        resetGame();
    }
});

document.addEventListener('keyup', (e) => {
    const isArrows = settings.controls === 'arrows';
    
    if ((isArrows && e.key === 'ArrowLeft') || (!isArrows && (e.key === 'a' || e.key === 'A'))) {
        keys.left = false;
    }
    if ((isArrows && e.key === 'ArrowRight') || (!isArrows && (e.key === 'd' || e.key === 'D'))) {
        keys.right = false;
    }
    if (e.key === 'Shift') keys.shift = false;
});

setInterval(() => {
    if (gameState === 'playing') {
        if (trafficMode) {
            createTrafficCar();
        } else {
            createObstacle();
        }
    }
}, 600);

setInterval(() => {
    if (gameState === 'playing' && trafficMode) {
        createTrafficCar();
    }
}, 300);

gameLoop();
