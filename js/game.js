const GameState = {
    START: 'start',
    PLAYING: 'playing',
    GAMEOVER: 'gameover'
};

class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.state = GameState.START;
        
        this.startScreen = document.getElementById('start-screen');
        this.gameOverScreen = document.getElementById('gameover-screen');
        this.gameHud = document.getElementById('game-hud');
        this.scoreValue = document.getElementById('score-value');
        this.livesValue = document.getElementById('lives-value');
        this.finalScoreValue = document.getElementById('final-score-value');
        this.highScoreValue = document.getElementById('high-score-value');
        this.highScoreFinal = document.getElementById('high-score-final');
        
        this.score = 0;
        this.lives = 3;
        this.highScore = Utils.getHighScore();
        
        this.lastTime = 0;
        this.deltaTime = 0;
        
        this.player = null;
        this.enemies = [];
        this.bullets = [];
        this.particleSystem = new ParticleSystem();
        this.starField = null;
        
        this.enemySpawnTimer = 0;
        this.enemySpawnInterval = 1000;
        this.difficultyTimer = 0;
        this.difficultyInterval = 10000;
        
        this.setupCanvas();
        this.setupEventListeners();
        this.updateHighScoreDisplay();
        this.gameLoop(0);
    }
    
    setupCanvas() {
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
    }
    
    resizeCanvas() {
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = window.innerWidth * dpr;
        this.canvas.height = window.innerHeight * dpr;
        this.canvas.style.width = window.innerWidth + 'px';
        this.canvas.style.height = window.innerHeight + 'px';
        this.ctx.scale(dpr, dpr);
        
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        
        if (!this.starField) {
            this.starField = new StarField(this.width, this.height, 120);
        } else {
            this.starField.resize(this.width, this.height);
        }
    }
    
    setupEventListeners() {
        const startBtn = document.getElementById('start-btn');
        const restartBtn = document.getElementById('restart-btn');
        
        startBtn.addEventListener('click', () => this.startGame());
        restartBtn.addEventListener('click', () => this.startGame());
        
        this.canvas.addEventListener('touchstart', (e) => this.handleTouchStart(e), { passive: false });
        this.canvas.addEventListener('touchmove', (e) => this.handleTouchMove(e), { passive: false });
        this.canvas.addEventListener('touchend', (e) => this.handleTouchEnd(e));
        
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
    }
    
    handleTouchStart(e) {
        e.preventDefault();
        if (this.state !== GameState.PLAYING) return;
        
        const touch = e.touches[0];
        this.handleInputStart(touch.clientX, touch.clientY);
    }
    
    handleTouchMove(e) {
        e.preventDefault();
        if (this.state !== GameState.PLAYING || !this.player.isDragging) return;
        
        const touch = e.touches[0];
        this.handleInputMove(touch.clientX, touch.clientY);
    }
    
    handleTouchEnd(e) {
        if (this.state !== GameState.PLAYING) return;
        this.handleInputEnd();
    }
    
    handleMouseDown(e) {
        if (this.state !== GameState.PLAYING) return;
        this.handleInputStart(e.clientX, e.clientY);
    }
    
    handleMouseMove(e) {
        if (this.state !== GameState.PLAYING || !this.player.isDragging) return;
        this.handleInputMove(e.clientX, e.clientY);
    }
    
    handleMouseUp(e) {
        if (this.state !== GameState.PLAYING) return;
        this.handleInputEnd();
    }
    
    handleInputStart(x, y) {
        this.player.isDragging = true;
        this.player.targetX = x;
        this.player.targetY = y;
    }
    
    handleInputMove(x, y) {
        this.player.targetX = Utils.clamp(x, this.player.width / 2, this.width - this.player.width / 2);
        this.player.targetY = Utils.clamp(y, this.player.height / 2, this.height - this.player.height / 2);
    }
    
    handleInputEnd() {
        this.player.isDragging = false;
    }
    
    startGame() {
        this.state = GameState.PLAYING;
        this.score = 0;
        this.lives = 3;
        this.enemySpawnInterval = 1000;
        
        this.enemies = [];
        this.bullets = [];
        this.particleSystem.clear();
        
        this.player = new Player(this.width / 2, this.height - 100, 50, 70);
        
        this.startScreen.classList.add('hidden');
        this.gameOverScreen.classList.add('hidden');
        this.gameHud.classList.remove('hidden');
        
        this.updateScoreDisplay();
        this.updateLivesDisplay();
    }
    
    gameOver() {
        this.state = GameState.GAMEOVER;
        Utils.saveHighScore(this.score);
        this.highScore = Utils.getHighScore();
        
        this.finalScoreValue.textContent = this.score;
        this.highScoreFinal.textContent = this.highScore;
        
        this.gameHud.classList.add('hidden');
        this.gameOverScreen.classList.remove('hidden');
    }
    
    spawnEnemy() {
        const types = [0, 0, 0, 1, 1, 2];
        const type = types[Utils.randomInt(0, types.length - 1)];
        const x = Utils.random(50, this.width - 50);
        const enemy = new Enemy(x, -50, type);
        this.enemies.push(enemy);
    }
    
    fireBullet() {
        const now = Date.now();
        if (this.player.canFire(now)) {
            this.player.fire(now);
            const bullet = new Bullet(this.player.x, this.player.y - this.player.height / 2, true);
            this.bullets.push(bullet);
        }
    }
    
    checkCollisions() {
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];
            if (!bullet.isPlayerBullet || !bullet.active) continue;
            
            for (let j = this.enemies.length - 1; j >= 0; j--) {
                const enemy = this.enemies[j];
                if (!enemy.active) continue;
                
                if (Utils.rectCollision(bullet.getBounds(), enemy.getBounds())) {
                    bullet.active = false;
                    enemy.hit();
                    
                    if (!enemy.active) {
                        this.score += enemy.points;
                        this.updateScoreDisplay();
                        this.particleSystem.createExplosion(enemy.x, enemy.y, enemy.color, 25);
                    } else {
                        this.particleSystem.createExplosion(enemy.x, enemy.y, enemy.color, 10);
                    }
                }
            }
        }
        
        if (!this.player.invincible) {
            for (let i = this.enemies.length - 1; i >= 0; i--) {
                const enemy = this.enemies[i];
                if (!enemy.active) continue;
                
                if (Utils.rectCollision(this.player.getBounds(), enemy.getBounds())) {
                    enemy.active = false;
                    this.playerHit();
                    this.particleSystem.createExplosion(enemy.x, enemy.y, enemy.color, 30);
                }
            }
        }
    }
    
    playerHit() {
        this.lives--;
        this.updateLivesDisplay();
        this.player.setInvincible(2000);
        this.particleSystem.createExplosion(this.player.x, this.player.y, '#00ffff', 20);
        
        if (this.lives <= 0) {
            this.gameOver();
        }
    }
    
    cleanup() {
        this.bullets = this.bullets.filter(bullet => {
            return bullet.active && bullet.y > -50 && bullet.y < this.height + 50;
        });
        
        this.enemies = this.enemies.filter(enemy => {
            if (!enemy.active) return false;
            if (enemy.y > this.height + 50) {
                this.playerHit();
                return false;
            }
            return true;
        });
    }
    
    updateScoreDisplay() {
        this.scoreValue.textContent = this.score;
    }
    
    updateLivesDisplay() {
        this.livesValue.textContent = '❤️'.repeat(this.lives);
    }
    
    updateHighScoreDisplay() {
        this.highScoreValue.textContent = this.highScore;
    }
    
    update(currentTime) {
        this.deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        this.starField.update();
        
        if (this.state === GameState.PLAYING) {
            this.player.update(this.deltaTime);
            
            if (this.player.isDragging) {
                this.fireBullet();
            }
            
            this.enemySpawnTimer += this.deltaTime;
            if (this.enemySpawnTimer >= this.enemySpawnInterval) {
                this.spawnEnemy();
                this.enemySpawnTimer = 0;
            }
            
            this.difficultyTimer += this.deltaTime;
            if (this.difficultyTimer >= this.difficultyInterval) {
                this.enemySpawnInterval = Math.max(300, this.enemySpawnInterval - 100);
                this.difficultyTimer = 0;
            }
            
            this.enemies.forEach(enemy => enemy.update());
            this.bullets.forEach(bullet => bullet.update());
            this.checkCollisions();
            this.cleanup();
        }
        
        this.particleSystem.update();
    }
    
    render() {
        this.ctx.fillStyle = '#0a0e27';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        this.starField.draw(this.ctx);
        
        if (this.state === GameState.PLAYING) {
            this.particleSystem.draw(this.ctx);
            
            this.bullets.forEach(bullet => bullet.draw(this.ctx));
            this.enemies.forEach(enemy => enemy.draw(this.ctx));
            this.player.draw(this.ctx);
        } else {
            this.particleSystem.draw(this.ctx);
        }
    }
    
    gameLoop(currentTime) {
        this.update(currentTime);
        this.render();
        requestAnimationFrame((time) => this.gameLoop(time));
    }
}

window.addEventListener('load', () => {
    new Game();
});
