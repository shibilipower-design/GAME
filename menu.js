let currentScreen = 'home';
let selectedCar = 0;

const settings = {
    difficulty: 'normal',
    sound: true,
    music: true,
    controls: 'arrows'
};

const carModels = [
    { name: 'Cyber Racer', color: '#00ffff', speed: 5, boost: 12 },
    { name: 'Neon Drift', color: '#ff1493', speed: 6, boost: 13 },
    { name: 'Tokyo Flash', color: '#ffff00', speed: 4, boost: 15 },
    { name: 'Street King', color: '#00ff00', speed: 7, boost: 11 },
    { name: 'Night Rider', color: '#ff8800', speed: 5, boost: 14 },
    { name: 'Purple Storm', color: '#8800ff', speed: 6, boost: 12 }
];

function showScreen(screen) {
    currentScreen = screen;
    document.getElementById('homeScreen').style.display = screen === 'home' ? 'flex' : 'none';
    document.getElementById('garageScreen').style.display = screen === 'garage' ? 'flex' : 'none';
    document.getElementById('settingsScreen').style.display = screen === 'settings' ? 'flex' : 'none';
    document.getElementById('gameScreen').style.display = screen === 'game' ? 'block' : 'none';
    
    if (screen === 'garage') {
        renderGarage();
    }
    if (screen === 'settings') {
        renderSettings();
    }
}

function renderGarage() {
    const garageGrid = document.getElementById('garageGrid');
    garageGrid.innerHTML = '';
    
    carModels.forEach((car, index) => {
        const carCard = document.createElement('div');
        carCard.className = 'car-card' + (index === selectedCar ? ' selected' : '');
        carCard.innerHTML = `
            <div class="car-preview" style="background: ${car.color}; box-shadow: 0 0 20px ${car.color};">
                <div style="width: 40px; height: 60px; background: ${car.color}; margin: 20px auto;"></div>
            </div>
            <h3>${car.name}</h3>
            <p>Speed: ${car.speed} | Boost: ${car.boost}</p>
        `;
        carCard.onclick = () => selectCar(index);
        garageGrid.appendChild(carCard);
    });
}

function selectCar(index) {
    selectedCar = index;
    const car = carModels[index];
    player.speed = car.speed;
    player.boostSpeed = car.boost;
    player.color = car.color;
    renderGarage();
}

function renderSettings() {
    document.getElementById('difficultyValue').textContent = settings.difficulty.toUpperCase();
    document.getElementById('soundValue').textContent = settings.sound ? 'ON' : 'OFF';
    document.getElementById('musicValue').textContent = settings.music ? 'ON' : 'OFF';
    document.getElementById('controlsValue').textContent = settings.controls.toUpperCase();
}

function changeSetting(setting, direction) {
    if (setting === 'difficulty') {
        const difficulties = ['easy', 'normal', 'hard', 'extreme'];
        let index = difficulties.indexOf(settings.difficulty);
        index = direction === 'next' ? (index + 1) % difficulties.length : (index - 1 + difficulties.length) % difficulties.length;
        settings.difficulty = difficulties[index];
        applyDifficulty();
    } else if (setting === 'sound') {
        settings.sound = !settings.sound;
    } else if (setting === 'music') {
        settings.music = !settings.music;
    } else if (setting === 'controls') {
        const controls = ['arrows', 'wasd'];
        settings.controls = settings.controls === 'arrows' ? 'wasd' : 'arrows';
    }
    renderSettings();
}

function applyDifficulty() {
    const difficultySettings = {
        easy: { baseSpeed: 2, speedIncrease: 0.3, obstacleInterval: 2000 },
        normal: { baseSpeed: 3, speedIncrease: 0.5, obstacleInterval: 1500 },
        hard: { baseSpeed: 4, speedIncrease: 0.7, obstacleInterval: 1000 },
        extreme: { baseSpeed: 5, speedIncrease: 1, obstacleInterval: 700 }
    };
    
    const diff = difficultySettings[settings.difficulty];
    if (typeof speed !== 'undefined') {
        speed = diff.baseSpeed;
    }
}

function startGame() {
    showScreen('game');
    applyDifficulty();
    resetGame();
}

document.addEventListener('DOMContentLoaded', () => {
    showScreen('home');
});
