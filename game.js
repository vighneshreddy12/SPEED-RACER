class CarGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gameState = 'menu'; // menu, playing, paused, gameOver
        this.score = 0;
        this.speed = 0;
        this.level = 1;
        this.highScore = localStorage.getItem('highScore') || 0;
        
        // Game objects
        this.player = null;
        this.obstacles = [];
        this.coins = [];
        this.roadLines = [];
        this.particles = [];
        this.powerUps = [];
        
        // Game settings
        this.gameSpeed = 2;
        this.obstacleSpawnRate = 0.02;
        this.coinSpawnRate = 0.01;
        this.roadLineSpawnRate = 0.1;
        this.powerUpSpawnRate = 0.005;
        
        // Audio
        this.audioContext = null;
        this.sounds = {};
        this.soundEnabled = true;
        this.musicEnabled = true;
        
        // Difficulty
        this.difficulty = 'medium';
        this.difficultyMultipliers = {
            easy: { obstacle: 0.7, speed: 0.8, coin: 1.2 },
            medium: { obstacle: 1.0, speed: 1.0, coin: 1.0 },
            hard: { obstacle: 1.5, speed: 1.3, coin: 0.8 }
        };
        
        // Input handling
        this.keys = {};
        this.setupEventListeners();
        
        // Initialize game
        this.init();
    }
    
    init() {
        this.updateDisplay();
        this.createRoadLines();
        this.initializeAudio();
        this.setupSettings();
        this.gameLoop();
    }
    
    initializeAudio() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.createSounds();
        } catch (error) {
            console.log('Audio not supported');
        }
    }
    
    createSounds() {
        // Create simple sound effects using Web Audio API
        this.sounds = {
            coin: this.createTone(800, 0.1, 'sine'),
            crash: this.createTone(200, 0.3, 'sawtooth'),
            engine: this.createTone(100, 0.5, 'square'),
            powerup: this.createTone(600, 0.2, 'triangle')
        };
    }
    
    createTone(frequency, duration, type = 'sine') {
        return () => {
            if (!this.soundEnabled || !this.audioContext) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.value = frequency;
            oscillator.type = type;
            
            gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + duration);
        };
    }
    
    setupSettings() {
        // Sound toggle
        document.getElementById('soundToggle').addEventListener('change', (e) => {
            this.soundEnabled = e.target.checked;
        });
        
        // Music toggle
        document.getElementById('musicToggle').addEventListener('change', (e) => {
            this.musicEnabled = e.target.checked;
        });
        
        // Difficulty selection
        document.getElementById('difficulty').addEventListener('change', (e) => {
            this.difficulty = e.target.value;
            this.updateDifficulty();
        });
        
        // Mobile touch controls
        this.setupTouchControls();
    }
    
    setupTouchControls() {
        const leftBtn = document.getElementById('leftBtn');
        const rightBtn = document.getElementById('rightBtn');
        const upBtn = document.getElementById('upBtn');
        const downBtn = document.getElementById('downBtn');
        
        // Touch events for mobile controls
        leftBtn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.keys['ArrowLeft'] = true;
        });
        
        leftBtn.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.keys['ArrowLeft'] = false;
        });
        
        rightBtn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.keys['ArrowRight'] = true;
        });
        
        rightBtn.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.keys['ArrowRight'] = false;
        });
        
        upBtn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.keys['ArrowUp'] = true;
        });
        
        upBtn.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.keys['ArrowUp'] = false;
        });
        
        downBtn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.keys['ArrowDown'] = true;
        });
        
        downBtn.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.keys['ArrowDown'] = false;
        });
        
        // Mouse events for desktop testing
        leftBtn.addEventListener('mousedown', (e) => {
            e.preventDefault();
            this.keys['ArrowLeft'] = true;
        });
        
        leftBtn.addEventListener('mouseup', (e) => {
            e.preventDefault();
            this.keys['ArrowLeft'] = false;
        });
        
        rightBtn.addEventListener('mousedown', (e) => {
            e.preventDefault();
            this.keys['ArrowRight'] = true;
        });
        
        rightBtn.addEventListener('mouseup', (e) => {
            e.preventDefault();
            this.keys['ArrowRight'] = false;
        });
        
        upBtn.addEventListener('mousedown', (e) => {
            e.preventDefault();
            this.keys['ArrowUp'] = true;
        });
        
        upBtn.addEventListener('mouseup', (e) => {
            e.preventDefault();
            this.keys['ArrowUp'] = false;
        });
        
        downBtn.addEventListener('mousedown', (e) => {
            e.preventDefault();
            this.keys['ArrowDown'] = true;
        });
        
        downBtn.addEventListener('mouseup', (e) => {
            e.preventDefault();
            this.keys['ArrowDown'] = false;
        });
    }
    
    updateDifficulty() {
        const multiplier = this.difficultyMultipliers[this.difficulty];
        this.obstacleSpawnRate = 0.02 * multiplier.obstacle;
        this.gameSpeed = 2 * multiplier.speed;
        this.coinSpawnRate = 0.01 * multiplier.coin;
    }
    
    setupEventListeners() {
        // Keyboard events
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            if (e.code === 'Space') {
                e.preventDefault();
                this.togglePause();
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
        
        // Button events
        document.getElementById('startBtn').addEventListener('click', () => {
            this.startGame();
        });
        
        document.getElementById('leaderboardBtn').addEventListener('click', () => {
            this.showLeaderboard();
        });
        
        document.getElementById('saveScoreBtn').addEventListener('click', () => {
            this.saveScore();
        });
        
        // Modal events
        document.querySelector('.close').addEventListener('click', () => {
            this.hideLeaderboard();
        });
        
        window.addEventListener('click', (e) => {
            const modal = document.getElementById('leaderboardModal');
            if (e.target === modal) {
                this.hideLeaderboard();
            }
        });
    }
    
    startGame() {
        this.gameState = 'playing';
        this.score = 0;
        this.speed = 0;
        this.level = 1;
        this.gameSpeed = 2;
        this.obstacles = [];
        this.coins = [];
        this.powerUps = [];
        this.particles = [];
        
        // Create player car
        this.player = {
            x: this.canvas.width / 2 - 25,
            y: this.canvas.height - 100,
            width: 50,
            height: 80,
            color: '#ff6b6b',
            speed: 0
        };
        
        this.updateDifficulty();
        this.hideOverlay();
        this.updateDisplay();
    }
    
    togglePause() {
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
            this.showOverlay('Game Paused', 'Press SPACE to resume');
        } else if (this.gameState === 'paused') {
            this.gameState = 'playing';
            this.hideOverlay();
        }
    }
    
    gameLoop() {
        this.update();
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
    
    update() {
        if (this.gameState !== 'playing') return;
        
        this.updatePlayer();
        this.updateObstacles();
        this.updateCoins();
        this.updatePowerUps();
        this.updateRoadLines();
        this.updateParticles();
        this.checkCollisions();
        this.updateScore();
        this.updateDisplay();
    }
    
    updatePlayer() {
        // Handle input
        if (this.keys['ArrowLeft'] && this.player.x > 50) {
            this.player.x -= 5;
        }
        if (this.keys['ArrowRight'] && this.player.x < this.canvas.width - 100) {
            this.player.x += 5;
        }
        if (this.keys['ArrowUp']) {
            this.gameSpeed = Math.min(this.gameSpeed + 0.1, 8);
        }
        if (this.keys['ArrowDown']) {
            this.gameSpeed = Math.max(this.gameSpeed - 0.1, 1);
        }
        
        this.speed = Math.round(this.gameSpeed * 20);
    }
    
    updateObstacles() {
        // Spawn obstacles
        if (Math.random() < this.obstacleSpawnRate) {
            this.spawnObstacle();
        }
        
        // Update obstacles
        this.obstacles = this.obstacles.filter(obstacle => {
            obstacle.y += this.gameSpeed;
            return obstacle.y < this.canvas.height + 50;
        });
    }
    
    updateCoins() {
        // Spawn coins
        if (Math.random() < this.coinSpawnRate) {
            this.spawnCoin();
        }
        
        // Update coins
        this.coins = this.coins.filter(coin => {
            coin.y += this.gameSpeed;
            coin.rotation += 0.1;
            return coin.y < this.canvas.height + 50;
        });
    }
    
    updatePowerUps() {
        // Spawn power-ups
        if (Math.random() < this.powerUpSpawnRate) {
            this.spawnPowerUp();
        }
        
        // Update power-ups
        this.powerUps = this.powerUps.filter(powerUp => {
            powerUp.y += this.gameSpeed;
            powerUp.rotation += 0.05;
            return powerUp.y < this.canvas.height + 50;
        });
    }
    
    updateRoadLines() {
        // Spawn road lines
        if (Math.random() < this.roadLineSpawnRate) {
            this.spawnRoadLine();
        }
        
        // Update road lines
        this.roadLines = this.roadLines.filter(line => {
            line.y += this.gameSpeed;
            return line.y < this.canvas.height + 50;
        });
    }
    
    updateParticles() {
        this.particles = this.particles.filter(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life--;
            particle.alpha = particle.life / particle.maxLife;
            return particle.life > 0;
        });
    }
    
    spawnObstacle() {
        const types = ['car', 'truck', 'cone'];
        const type = types[Math.floor(Math.random() * types.length)];
        
        this.obstacles.push({
            x: 50 + Math.random() * (this.canvas.width - 150),
            y: -50,
            width: type === 'truck' ? 60 : 40,
            height: type === 'truck' ? 100 : 60,
            type: type,
            color: this.getRandomColor()
        });
    }
    
    spawnCoin() {
        this.coins.push({
            x: 50 + Math.random() * (this.canvas.width - 100),
            y: -30,
            width: 20,
            height: 20,
            rotation: 0,
            value: 10
        });
    }
    
    spawnPowerUp() {
        const types = ['speed', 'shield', 'multiplier'];
        const type = types[Math.floor(Math.random() * types.length)];
        const colors = {
            speed: '#00ff00',
            shield: '#0080ff',
            multiplier: '#ff8000'
        };
        
        this.powerUps.push({
            x: 50 + Math.random() * (this.canvas.width - 100),
            y: -30,
            width: 25,
            height: 25,
            type: type,
            color: colors[type],
            rotation: 0
        });
    }
    
    spawnRoadLine() {
        this.roadLines.push({
            x: this.canvas.width / 2 - 2,
            y: -20,
            width: 4,
            height: 40
        });
    }
    
    createRoadLines() {
        for (let i = 0; i < 20; i++) {
            this.roadLines.push({
                x: this.canvas.width / 2 - 2,
                y: i * 30,
                width: 4,
                height: 20
            });
        }
    }
    
    checkCollisions() {
        // Check obstacle collisions
        for (let obstacle of this.obstacles) {
            if (this.isColliding(this.player, obstacle)) {
                this.gameOver();
                return;
            }
        }
        
        // Check coin collisions
        for (let i = this.coins.length - 1; i >= 0; i--) {
            const coin = this.coins[i];
            if (this.isColliding(this.player, coin)) {
                this.score += coin.value;
                this.coins.splice(i, 1);
                this.createParticles(coin.x + coin.width/2, coin.y + coin.height/2, '#FFD700');
                this.canvas.classList.add('pulse');
                setTimeout(() => this.canvas.classList.remove('pulse'), 200);
                this.sounds.coin();
            }
        }
        
        // Check power-up collisions
        for (let i = this.powerUps.length - 1; i >= 0; i--) {
            const powerUp = this.powerUps[i];
            if (this.isColliding(this.player, powerUp)) {
                this.activatePowerUp(powerUp);
                this.powerUps.splice(i, 1);
                this.createParticles(powerUp.x + powerUp.width/2, powerUp.y + powerUp.height/2, powerUp.color);
                this.sounds.powerup();
            }
        }
    }
    
    isColliding(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }
    
    createParticles(x, y, color) {
        for (let i = 0; i < 10; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4,
                life: 30,
                maxLife: 30,
                color: color,
                alpha: 1
            });
        }
    }
    
    updateScore() {
        this.score += Math.floor(this.gameSpeed);
        
        // Level progression
        const newLevel = Math.floor(this.score / 1000) + 1;
        if (newLevel > this.level) {
            this.level = newLevel;
            this.increaseDifficulty();
        }
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('highScore', this.highScore);
        }
    }
    
    increaseDifficulty() {
        // Gradually increase difficulty as level progresses
        this.obstacleSpawnRate *= 1.1;
        this.gameSpeed = Math.min(this.gameSpeed + 0.2, 12);
    }
    
    gameOver() {
        this.gameState = 'gameOver';
        this.showOverlay('Game Over!', `Final Score: ${this.score}`);
        
        // Create explosion particles
        this.createParticles(
            this.player.x + this.player.width/2,
            this.player.y + this.player.height/2,
            '#ff6b6b'
        );
        
        // Play crash sound
        this.sounds.crash();
    }
    
    activatePowerUp(powerUp) {
        switch (powerUp.type) {
            case 'speed':
                this.gameSpeed = Math.min(this.gameSpeed + 1, 10);
                break;
            case 'shield':
                // Add shield effect (implement shield logic)
                break;
            case 'multiplier':
                this.score += 100;
                break;
        }
    }
    
    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw road
        this.drawRoad();
        
        // Draw road lines
        this.drawRoadLines();
        
        // Draw game objects
        if (this.gameState === 'playing' || this.gameState === 'paused') {
            this.drawPlayer();
            this.drawObstacles();
            this.drawCoins();
            this.drawPowerUps();
            this.drawParticles();
        }
        
        // Draw UI
        this.drawUI();
    }
    
    drawRoad() {
        // Road background with texture
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#2a2a2a');
        gradient.addColorStop(0.5, '#1a1a1a');
        gradient.addColorStop(1, '#2a2a2a');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(50, 0, this.canvas.width - 100, this.canvas.height);
        
        // Road texture lines
        this.ctx.strokeStyle = '#444';
        this.ctx.lineWidth = 1;
        for (let i = 0; i < this.canvas.height; i += 20) {
            this.ctx.beginPath();
            this.ctx.moveTo(60, i);
            this.ctx.lineTo(this.canvas.width - 60, i);
            this.ctx.stroke();
        }
        
        // Road edges with 3D effect
        const edgeGradient = this.ctx.createLinearGradient(0, 0, 10, 0);
        edgeGradient.addColorStop(0, '#666');
        edgeGradient.addColorStop(1, '#333');
        
        this.ctx.fillStyle = edgeGradient;
        this.ctx.fillRect(45, 0, 10, this.canvas.height);
        this.ctx.fillRect(this.canvas.width - 55, 0, 10, this.canvas.height);
        
        // White road markings
        this.ctx.fillStyle = '#fff';
        this.ctx.fillRect(45, 0, 5, this.canvas.height);
        this.ctx.fillRect(this.canvas.width - 50, 0, 5, this.canvas.height);
    }
    
    drawRoadLines() {
        this.ctx.fillStyle = '#fff';
        for (let line of this.roadLines) {
            this.ctx.fillRect(line.x, line.y, line.width, line.height);
        }
    }
    
    drawPlayer() {
        if (!this.player) return;
        
        this.ctx.save();
        
        // Car shadow
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        this.ctx.fillRect(this.player.x + 3, this.player.y + 3, this.player.width, this.player.height);
        
        // Car body with gradient
        const carGradient = this.ctx.createLinearGradient(
            this.player.x, this.player.y, 
            this.player.x, this.player.y + this.player.height
        );
        carGradient.addColorStop(0, this.lightenColor(this.player.color, 20));
        carGradient.addColorStop(0.5, this.player.color);
        carGradient.addColorStop(1, this.darkenColor(this.player.color, 20));
        
        this.ctx.fillStyle = carGradient;
        this.ctx.fillRect(this.player.x, this.player.y, this.player.width, this.player.height);
        
        // Car body outline
        this.ctx.strokeStyle = this.darkenColor(this.player.color, 30);
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(this.player.x, this.player.y, this.player.width, this.player.height);
        
        // Windshield
        this.ctx.fillStyle = 'rgba(135, 206, 235, 0.3)';
        this.ctx.fillRect(this.player.x + 8, this.player.y + 8, 34, 20);
        
        // Windows
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        this.ctx.fillRect(this.player.x + 5, this.player.y + 10, 10, 15);
        this.ctx.fillRect(this.player.x + 35, this.player.y + 10, 10, 15);
        
        // Wheels
        this.ctx.fillStyle = '#333';
        this.ctx.fillRect(this.player.x + 3, this.player.y + 60, 12, 18);
        this.ctx.fillRect(this.player.x + 35, this.player.y + 60, 12, 18);
        
        // Wheel rims
        this.ctx.fillStyle = '#666';
        this.ctx.fillRect(this.player.x + 5, this.player.y + 62, 8, 14);
        this.ctx.fillRect(this.player.x + 37, this.player.y + 62, 8, 14);
        
        // Headlights
        this.ctx.fillStyle = '#ffff99';
        this.ctx.fillRect(this.player.x + 8, this.player.y + 2, 6, 4);
        this.ctx.fillRect(this.player.x + 36, this.player.y + 2, 6, 4);
        
        // Taillights
        this.ctx.fillStyle = '#ff4444';
        this.ctx.fillRect(this.player.x + 8, this.player.y + 74, 6, 4);
        this.ctx.fillRect(this.player.x + 36, this.player.y + 74, 6, 4);
        
        this.ctx.restore();
    }
    
    drawObstacles() {
        for (let obstacle of this.obstacles) {
            this.ctx.save();
            
            // Shadow
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            this.ctx.fillRect(obstacle.x + 2, obstacle.y + 2, obstacle.width, obstacle.height);
            
            // Car body with gradient
            const obstacleGradient = this.ctx.createLinearGradient(
                obstacle.x, obstacle.y, 
                obstacle.x, obstacle.y + obstacle.height
            );
            obstacleGradient.addColorStop(0, this.lightenColor(obstacle.color, 15));
            obstacleGradient.addColorStop(0.5, obstacle.color);
            obstacleGradient.addColorStop(1, this.darkenColor(obstacle.color, 15));
            
            this.ctx.fillStyle = obstacleGradient;
            this.ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
            
            // Car outline
            this.ctx.strokeStyle = this.darkenColor(obstacle.color, 25);
            this.ctx.lineWidth = 1;
            this.ctx.strokeRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
            
            // Add details based on type
            if (obstacle.type === 'car') {
                // Windows
                this.ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
                this.ctx.fillRect(obstacle.x + 4, obstacle.y + 4, 8, 10);
                this.ctx.fillRect(obstacle.x + 28, obstacle.y + 4, 8, 10);
                
                // Wheels
                this.ctx.fillStyle = '#333';
                this.ctx.fillRect(obstacle.x + 2, obstacle.y + 45, 10, 12);
                this.ctx.fillRect(obstacle.x + 28, obstacle.y + 45, 10, 12);
                
                // Headlights
                this.ctx.fillStyle = '#ffff99';
                this.ctx.fillRect(obstacle.x + 6, obstacle.y + 1, 4, 3);
                this.ctx.fillRect(obstacle.x + 30, obstacle.y + 1, 4, 3);
                
            } else if (obstacle.type === 'truck') {
                // Windows
                this.ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
                this.ctx.fillRect(obstacle.x + 4, obstacle.y + 4, 12, 15);
                this.ctx.fillRect(obstacle.x + 44, obstacle.y + 4, 12, 15);
                
                // Wheels
                this.ctx.fillStyle = '#333';
                this.ctx.fillRect(obstacle.x + 2, obstacle.y + 75, 12, 18);
                this.ctx.fillRect(obstacle.x + 46, obstacle.y + 75, 12, 18);
                
                // Headlights
                this.ctx.fillStyle = '#ffff99';
                this.ctx.fillRect(obstacle.x + 8, obstacle.y + 1, 6, 4);
                this.ctx.fillRect(obstacle.x + 46, obstacle.y + 1, 6, 4);
                
            } else if (obstacle.type === 'cone') {
                // Cone gradient
                const coneGradient = this.ctx.createLinearGradient(
                    obstacle.x, obstacle.y, 
                    obstacle.x + obstacle.width, obstacle.y + obstacle.height
                );
                coneGradient.addColorStop(0, '#ff6b6b');
                coneGradient.addColorStop(1, '#ff4444');
                
                this.ctx.fillStyle = coneGradient;
                this.ctx.beginPath();
                this.ctx.moveTo(obstacle.x + obstacle.width/2, obstacle.y);
                this.ctx.lineTo(obstacle.x, obstacle.y + obstacle.height);
                this.ctx.lineTo(obstacle.x + obstacle.width, obstacle.y + obstacle.height);
                this.ctx.closePath();
                this.ctx.fill();
                
                // Cone stripes
                this.ctx.strokeStyle = '#fff';
                this.ctx.lineWidth = 2;
                for (let i = 0; i < 3; i++) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(obstacle.x + 5 + i * 10, obstacle.y + 10 + i * 15);
                    this.ctx.lineTo(obstacle.x + obstacle.width - 5 - i * 10, obstacle.y + 10 + i * 15);
                    this.ctx.stroke();
                }
            }
            
            this.ctx.restore();
        }
    }
    
    drawCoins() {
        for (let coin of this.coins) {
            this.ctx.save();
            this.ctx.translate(coin.x + coin.width/2, coin.y + coin.height/2);
            this.ctx.rotate(coin.rotation);
            
            // Coin shadow
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            this.ctx.beginPath();
            this.ctx.arc(2, 2, coin.width/2, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Coin outer ring
            const coinGradient = this.ctx.createRadialGradient(0, 0, 0, 0, 0, coin.width/2);
            coinGradient.addColorStop(0, '#FFD700');
            coinGradient.addColorStop(0.7, '#FFA500');
            coinGradient.addColorStop(1, '#FF8C00');
            
            this.ctx.fillStyle = coinGradient;
            this.ctx.beginPath();
            this.ctx.arc(0, 0, coin.width/2, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Coin border
            this.ctx.strokeStyle = '#B8860B';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
            
            // Coin center
            this.ctx.fillStyle = '#FFD700';
            this.ctx.beginPath();
            this.ctx.arc(0, 0, coin.width/3, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Coin shine effect
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            this.ctx.beginPath();
            this.ctx.arc(-coin.width/6, -coin.width/6, coin.width/6, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.restore();
        }
    }
    
    drawPowerUps() {
        for (let powerUp of this.powerUps) {
            this.ctx.save();
            this.ctx.translate(powerUp.x + powerUp.width/2, powerUp.y + powerUp.height/2);
            this.ctx.rotate(powerUp.rotation);
            
            // Power-up shadow
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            this.ctx.fillRect(-powerUp.width/2 + 2, -powerUp.height/2 + 2, powerUp.width, powerUp.height);
            
            // Power-up body
            this.ctx.fillStyle = powerUp.color;
            this.ctx.fillRect(-powerUp.width/2, -powerUp.height/2, powerUp.width, powerUp.height);
            
            // Power-up border
            this.ctx.strokeStyle = this.lightenColor(powerUp.color, 30);
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(-powerUp.width/2, -powerUp.height/2, powerUp.width, powerUp.height);
            
            // Power-up symbol
            this.ctx.fillStyle = '#fff';
            this.ctx.font = '12px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            
            let symbol = '';
            switch (powerUp.type) {
                case 'speed': symbol = '⚡'; break;
                case 'shield': symbol = '🛡️'; break;
                case 'multiplier': symbol = '×'; break;
            }
            
            this.ctx.fillText(symbol, 0, 0);
            
            this.ctx.restore();
        }
    }
    
    drawParticles() {
        for (let particle of this.particles) {
            this.ctx.save();
            this.ctx.globalAlpha = particle.alpha;
            this.ctx.fillStyle = particle.color;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, 3, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        }
    }
    
    drawUI() {
        if (this.gameState === 'paused') {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            
            this.ctx.fillStyle = '#fff';
            this.ctx.font = '48px Orbitron';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('PAUSED', this.canvas.width/2, this.canvas.height/2);
        }
    }
    
    showOverlay(title, message) {
        document.getElementById('overlayTitle').textContent = title;
        document.getElementById('overlayMessage').textContent = message;
        document.getElementById('gameOverlay').style.display = 'flex';
        
        if (this.gameState === 'gameOver') {
            document.getElementById('startBtn').textContent = 'Play Again';
        } else {
            document.getElementById('startBtn').textContent = 'Start Game';
        }
    }
    
    hideOverlay() {
        document.getElementById('gameOverlay').style.display = 'none';
    }
    
    showLeaderboard() {
        document.getElementById('leaderboardModal').style.display = 'block';
        this.loadLeaderboard();
    }
    
    hideLeaderboard() {
        document.getElementById('leaderboardModal').style.display = 'none';
    }
    
    async loadLeaderboard() {
        try {
            const response = await fetch('/api/leaderboard');
            const data = await response.json();
            this.displayLeaderboard(data);
        } catch (error) {
            console.error('Error loading leaderboard:', error);
            this.displayLeaderboard([]);
        }
    }
    
    displayLeaderboard(scores) {
        const list = document.getElementById('leaderboardList');
        list.innerHTML = '';
        
        if (scores.length === 0) {
            list.innerHTML = '<p style="text-align: center; opacity: 0.7;">No scores yet. Be the first!</p>';
            return;
        }
        
        scores.forEach((score, index) => {
            const item = document.createElement('div');
            item.className = 'leaderboard-item';
            item.innerHTML = `
                <span class="leaderboard-rank">#${index + 1}</span>
                <span class="leaderboard-name">${score.player_name}</span>
                <span class="leaderboard-score">${score.score}</span>
            `;
            list.appendChild(item);
        });
    }
    
    async saveScore() {
        const playerName = document.getElementById('playerName').value.trim();
        if (!playerName) {
            alert('Please enter your name!');
            return;
        }
        
        if (this.score === 0) {
            alert('No score to save!');
            return;
        }
        
        try {
            const response = await fetch('/api/scores', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    player_name: playerName,
                    score: this.score
                })
            });
            
            if (response.ok) {
                alert('Score saved successfully!');
                document.getElementById('playerName').value = '';
                this.loadLeaderboard();
            } else {
                alert('Error saving score. Please try again.');
            }
        } catch (error) {
            console.error('Error saving score:', error);
            alert('Error saving score. Please try again.');
        }
    }
    
    updateDisplay() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('speed').textContent = this.speed;
        document.getElementById('highScore').textContent = this.highScore;
        document.getElementById('level').textContent = this.level;
    }
    
    getRandomColor() {
        const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3', '#54a0ff'];
        return colors[Math.floor(Math.random() * colors.length)];
    }
    
    lightenColor(color, percent) {
        const num = parseInt(color.replace("#", ""), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) + amt;
        const G = (num >> 8 & 0x00FF) + amt;
        const B = (num & 0x0000FF) + amt;
        return "#" + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
            (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
            (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
    }
    
    darkenColor(color, percent) {
        const num = parseInt(color.replace("#", ""), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) - amt;
        const G = (num >> 8 & 0x00FF) - amt;
        const B = (num & 0x0000FF) - amt;
        return "#" + (0x1000000 + (R > 255 ? 255 : R < 0 ? 0 : R) * 0x10000 +
            (G > 255 ? 255 : G < 0 ? 0 : G) * 0x100 +
            (B > 255 ? 255 : B < 0 ? 0 : B)).toString(16).slice(1);
    }
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    new CarGame();
});
