// --- Starfield Animation ---
let stars = [];
function resizeStarfield() {
    const starfield = document.getElementById('starfield');
    starfield.width = window.innerWidth;
    starfield.height = window.innerHeight;
}
function createStars() {
    const starfield = document.getElementById('starfield');
    stars = [];
    for (let i = 0; i < 120; i++) {
        stars.push({
            x: Math.random() * starfield.width,
            y: Math.random() * starfield.height,
            r: Math.random() * 1.5 + 0.5,
            s: Math.random() * 1.5 + 0.5
        });
    }
}
function animateStarfield() {
    const starfield = document.getElementById('starfield');
    const ctx = starfield.getContext('2d');
    ctx.clearRect(0, 0, starfield.width, starfield.height);
    ctx.save();
    ctx.fillStyle = '#fff';
    for (let star of stars) {
        ctx.globalAlpha = 0.5 + 0.5 * Math.sin(Date.now() / 400 + star.x);
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, 2 * Math.PI);
        ctx.fill();
        star.y += star.s * 0.7;
        if (star.y > starfield.height) {
            star.y = 0;
            star.x = Math.random() * starfield.width;
        }
    }
    ctx.restore();
    requestAnimationFrame(animateStarfield);
}
window.addEventListener('resize', () => {
    resizeStarfield();
    createStars();
});
// Space Shooter Adventure - DOM-based version

// --- DOM Elements ---
const gameArea = document.getElementById('game-area');
const player = document.getElementById('player');
const scoreBoard = document.getElementById('scoreBoard');
const livesDisplay = document.getElementById('lives');
const splashScreen = document.getElementById('splashScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const finalScore = document.getElementById('finalScore');
const restartBtn = document.getElementById('restartBtn');
const pauseBtn = document.getElementById('pauseBtn');

// --- Game State ---
let score = 0;
let leftPressed = false;
let rightPressed = false;
let canShoot = true;
let lives = 3;
let paused = false;
const playerSpeed = 7;
const laserSpeed = 10;
const enemySpeed = 2.5;
const laserCooldown = 200; // ms
let enemyInterval = null;
let animationId = null;

// --- Player Movement ---
function movePlayer() {
    let left = player.offsetLeft;
    if (leftPressed) left -= playerSpeed;
    if (rightPressed) left += playerSpeed;
    // Strict boundaries
    if (left < 0) left = 0;
    if (left > gameArea.clientWidth - player.clientWidth) left = gameArea.clientWidth - player.clientWidth;
    player.style.left = left + 'px';
}

// --- Shooting Mechanic ---
const shootSound = new Audio('shoot-1-81135.mp3');
function shootProjectile() {
    if (!canShoot) return;
    canShoot = false;
    setTimeout(() => canShoot = true, laserCooldown);
    const laser = document.createElement('div');
    laser.className = 'laser';
    // Position laser at top-center of player
    const playerRect = player.getBoundingClientRect();
    const areaRect = gameArea.getBoundingClientRect();
    const laserX = player.offsetLeft + player.clientWidth / 2 - 3;
    const laserY = player.offsetTop - 24;
    laser.style.left = laserX + 'px';
    laser.style.top = laserY + 'px';
    gameArea.appendChild(laser);
    // Play shoot sound
    try {
        shootSound.currentTime = 0;
        shootSound.play();
    } catch (e) {}
}

// --- Enemy Spawning ---
function spawnEnemy() {
    const enemy = document.createElement('div');
    enemy.className = 'enemy';
    // Randomize enemy X position, not fixed columns
    const minX = 0;
    const maxX = gameArea.clientWidth - 40;
    const x = Math.random() * (maxX - minX) + minX;
    enemy.style.left = x + 'px';
    enemy.style.top = '0px';
    gameArea.appendChild(enemy);
}

// --- Collision Detection ---
function isColliding(rect1, rect2) {
    return !(
        rect1.right < rect2.left ||
        rect1.left > rect2.right ||
        rect1.bottom < rect2.top ||
        rect1.top > rect2.bottom
    );
}

// --- Score & Lives ---
function updateScore() {
    score += 10;
    scoreBoard.childNodes[0].textContent = 'Score: ' + score + ' | Lives: ';
}
function updateLives() {
    livesDisplay.textContent = lives;
}

// --- Main Game Loop ---
function gameLoop() {
    if (paused) {
        animationId = requestAnimationFrame(gameLoop);
        return;
    }
    // Move player
    movePlayer();

    // Move lasers
    const lasers = Array.from(document.getElementsByClassName('laser'));
    for (let laser of lasers) {
        let top = parseFloat(laser.style.top);
        top -= laserSpeed;
        laser.style.top = top + 'px';
        // Remove if off screen
        if (top < -24) laser.remove();
    }

    // Move enemies
    const enemies = Array.from(document.getElementsByClassName('enemy'));
    for (let enemy of enemies) {
        let top = parseFloat(enemy.style.top);
        top += enemySpeed;
        enemy.style.top = top + 'px';
        // Remove if off screen and lose a life
        if (top > gameArea.clientHeight) {
            enemy.remove();
            lives--;
            updateLives();
            if (lives <= 0) {
                endGame();
                return;
            }
        }
    }

    // Collision detection
    for (let laser of lasers) {
        const laserRect = laser.getBoundingClientRect();
        for (let enemy of enemies) {
            const enemyRect = enemy.getBoundingClientRect();
            if (isColliding(laserRect, enemyRect)) {
                // Explosion effect
                showExplosion(enemy);
                laser.remove();
                enemy.remove();
                updateScore();
                break;
            }
        }
    }

// --- Explosion Effect ---
function showExplosion(enemyElem) {
    const explosion = document.createElement('div');
    explosion.style.position = 'absolute';
    explosion.style.left = enemyElem.style.left;
    explosion.style.top = enemyElem.style.top;
    explosion.style.width = enemyElem.offsetWidth + 'px';
    explosion.style.height = enemyElem.offsetHeight + 'px';
    explosion.style.borderRadius = '50%';
    explosion.style.background = 'radial-gradient(circle, #fff 0%, #ff0033 60%, transparent 100%)';
    explosion.style.zIndex = 10;
    explosion.style.pointerEvents = 'none';
    explosion.style.opacity = '0.8';
    explosion.style.transition = 'opacity 0.4s, transform 0.4s';
    gameArea.appendChild(explosion);
    setTimeout(() => {
        explosion.style.opacity = '0';
        explosion.style.transform = 'scale(2)';
    }, 10);
    setTimeout(() => explosion.remove(), 410);
}

    animationId = requestAnimationFrame(gameLoop);
}

function endGame() {
    clearInterval(enemyInterval);
    if (animationId) cancelAnimationFrame(animationId);
    gameOverScreen.style.display = 'flex';
    finalScore.textContent = 'Final Score: ' + score;
}

// --- Controls ---
window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft') leftPressed = true;
    if (e.code === 'ArrowRight') rightPressed = true;
    if (e.code === 'ArrowUp') shootProjectile();
    if (e.code === 'KeyP') togglePause();
});
window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft') leftPressed = false;
    if (e.code === 'ArrowRight') rightPressed = false;
});

pauseBtn.addEventListener('click', togglePause);

function togglePause() {
    paused = !paused;
    pauseBtn.textContent = paused ? 'Resume' : 'Pause';
}

// --- Game Start & Splash ---
function startGame() {
    score = 0;
    lives = 3;
    // Ensure score display is 0 at start
    scoreBoard.childNodes[0].textContent = 'Score: 0 | Lives: ';
    updateLives();
    gameOverScreen.style.display = 'none';
    // Remove all lasers and enemies
    Array.from(document.getElementsByClassName('laser')).forEach(e => e.remove());
    Array.from(document.getElementsByClassName('enemy')).forEach(e => e.remove());
    // Center player
    player.style.left = (gameArea.clientWidth / 2 - player.clientWidth / 2) + 'px';
    player.style.bottom = '30px';
    // Start enemy spawn
    if (enemyInterval) clearInterval(enemyInterval);
    enemyInterval = setInterval(spawnEnemy, 2000);
    // Start game loop
    if (animationId) cancelAnimationFrame(animationId);
    animationId = requestAnimationFrame(gameLoop);
    paused = false;
    pauseBtn.textContent = 'Pause';
}

function showSplashThenStart() {
    resizeStarfield();
    createStars();
    animateStarfield();
    splashScreen.style.display = 'flex';
    gameOverScreen.style.display = 'none';
    setTimeout(() => {
        splashScreen.style.display = 'none';
        startGame();
    }, 2000);
}

restartBtn.addEventListener('click', showSplashThenStart);

window.onload = showSplashThenStart;
