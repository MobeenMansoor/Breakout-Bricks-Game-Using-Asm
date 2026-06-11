document.addEventListener('DOMContentLoaded', () => {
    // UI Elements
    const scoreDisplay = document.getElementById('score-display');
    const levelDisplay = document.getElementById('level-display');
    const livesDisplay = document.getElementById('lives-display');
    const comboDisplay = document.getElementById('combo-display');
    const comboValue = document.getElementById('combo-value');
    
    const screenMenu = document.getElementById('screen-menu');
    const screenGameover = document.getElementById('screen-gameover');
    const screenLevelclear = document.getElementById('screen-levelclear');
    const screenWin = document.getElementById('screen-win');
    const connStatus = document.getElementById('conn-status');
    const startBtn = document.getElementById('start-btn');
    const playAgainBtn = document.getElementById('play-again-btn');
    const winPlayAgainBtn = document.getElementById('win-play-again-btn');
    const levelClearBtn = document.getElementById('levelclear-btn');
    
    const finalScore = document.getElementById('final-score');
    const winScore = document.getElementById('win-score');

    // Brick color map (matches renderer)
    const brickColorMap = {
        1: '#ff0055',
        2: '#ffaa00',
        3: '#fffa00',
        4: '#00ff66',
        5: '#00f0ff',
        6: '#a020f0',
        7: '#ff0000'
    };

    // Systems
    const bgCanvas = document.getElementById('bg-canvas');
    const gameCanvas = document.getElementById('game-canvas');
    const renderer = new Renderer(bgCanvas, gameCanvas);
    const particles = new ParticleSystem();
    const audio = new AudioSystem();
    
    // Game State tracking for event detection
    let lastState = null;
    let localFrameCounter = 0;
    
    // Animation loop
    function loop() {
        particles.update();
        if (lastState) {
            renderer.render(lastState, particles);
        } else {
            renderer.render(null, null); // Just draw background
        }
        requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    // Handle incoming state from assembly backend
    function handleStateUpdate(state) {
        // Detect events by comparing with last state
        if (lastState) {
            detectEvents(lastState, state);
        }
        
        updateUI(state);
        
        lastState = state;
        localFrameCounter++;
    }

    function detectEvents(oldState, newState) {
        // Score increased (Brick hit and destroyed - color matched!)
        if (newState.game.score > oldState.game.score) {
            // Find which brick was destroyed to spawn particles there
            for (let i = 0; i < 50; i++) {
                if (oldState.bricks[i] !== 0 && newState.bricks[i] === 0) {
                    const row = Math.floor(i / 10);
                    const col = i % 10;
                    const bx = 10 + col * 30 + 15;
                    const by = 20 + row * 10 + 5;
                    const color = brickColorMap[oldState.bricks[i]] || '#fff';
                    
                    particles.brickExplosion(bx, by, color);
                    audio.playBrickHit(row);
                    break;
                }
            }
        }
        
        // Ball color changed but no score increase = color mismatch bounce
        if (newState.ball.color !== oldState.ball.color && newState.game.score === oldState.game.score) {
            // Mismatch bounce - small spark effect at ball position
            particles.wallHit(newState.ball.x, newState.ball.y);
        }

        // Paddle hit (ball dy changed from positive to negative near paddle)
        if (oldState.ball.dy > 0 && newState.ball.dy < 0 && newState.ball.y > 175) {
            particles.paddleHit(newState.ball.x, 180);
            audio.playPaddleHit();
        }

        // Wall hit (dx changed polarity near edges, or dy changed near top)
        if ((oldState.ball.dx * newState.ball.dx < 0 && (newState.ball.x < 10 || newState.ball.x > 310)) ||
            (oldState.ball.dy * newState.ball.dy < 0 && newState.ball.y < 10)) {
            particles.wallHit(newState.ball.x, newState.ball.y);
            audio.playWallHit();
        }

        // Life lost
        if (newState.game.lives < oldState.game.lives) {
            audio.playDie();
            document.getElementById('game-container').animate([
                { transform: 'translate(10px, 0)' },
                { transform: 'translate(-10px, 0)' },
                { transform: 'translate(5px, 0)' },
                { transform: 'translate(-5px, 0)' },
                { transform: 'translate(0, 0)' }
            ], { duration: 300 });
        }

        // Level clear
        if (newState.game.state === 4 && oldState.game.state !== 4) {
            audio.playPowerup(); // Celebration sound
        }

        // Powerup collected
        if (oldState.powerup.active === 1 && newState.powerup.active === 0 && newState.game.state === 1 && newState.ball.y > oldState.ball.y) {
            audio.playPowerup();
        }
    }

    function updateUI(state) {
        // Update HUD
        scoreDisplay.textContent = state.game.score.toString().padStart(6, '0');
        levelDisplay.textContent = state.game.level;
        
        let hearts = '';
        for(let i=0; i<state.game.lives; i++) hearts += '❤️';
        livesDisplay.textContent = hearts;

        if (state.game.combo > 1) {
            comboDisplay.classList.remove('hidden');
            comboValue.textContent = 'x' + state.game.combo;
            comboDisplay.style.transform = 'scale(1.2)';
            setTimeout(() => comboDisplay.style.transform = 'scale(1)', 100);
        } else {
            comboDisplay.classList.add('hidden');
        }

        // Handle Screen States (0=menu, 1=playing, 2=ball_launch, 3=game_over, 4=level_clear, 5=win)
        hideAllScreens();
        
        switch (state.game.state) {
            case 0: // Menu
                screenMenu.classList.add('active');
                break;
            case 3: // Game Over
                screenGameover.classList.add('active');
                finalScore.textContent = state.game.score;
                break;
            case 4: // Level Clear
                screenLevelclear.classList.add('active');
                break;
            case 5: // Win
                screenWin.classList.add('active');
                winScore.textContent = state.game.score;
                break;
        }
    }

    function hideAllScreens() {
        screenMenu.classList.remove('active');
        screenGameover.classList.remove('active');
        screenLevelclear.classList.remove('active');
        screenWin.classList.remove('active');
    }

    // WebSocket Connection
    const ws = new WSClient(
        (state) => handleStateUpdate(state),
        () => {
            connStatus.textContent = 'CONNECTED TO BACKEND';
            connStatus.className = 'status-connected';
            setTimeout(() => { if (connStatus.className === 'status-connected') connStatus.style.opacity = 0; }, 3000);
        },
        () => {
            connStatus.textContent = 'CONNECTION LOST. RECONNECTING...';
            connStatus.className = 'status-error';
            connStatus.style.opacity = 1;
        }
    );

    ws.connect();

    function triggerLaunch(btn) {
        ws.input.launch = true;
        btn.style.transform = 'scale(0.9)';
        setTimeout(() => {
            btn.style.transform = 'scale(1)';
            ws.input.launch = false;
        }, 100);
    }

    // Start/Restart Button logic
    startBtn.addEventListener('click', () => triggerLaunch(startBtn));
    playAgainBtn.addEventListener('click', () => triggerLaunch(playAgainBtn));
    winPlayAgainBtn.addEventListener('click', () => triggerLaunch(winPlayAgainBtn));
    levelClearBtn.addEventListener('click', () => triggerLaunch(levelClearBtn));
});
