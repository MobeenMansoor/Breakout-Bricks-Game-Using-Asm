class Renderer {
    constructor(bgCanvas, gameCanvas) {
        this.bgCanvas = bgCanvas;
        this.gameCanvas = gameCanvas;
        this.bgCtx = bgCanvas.getContext('2d');
        this.ctx = gameCanvas.getContext('2d');

        // Virtual resolution matching assembly (Mode 13h)
        this.vWidth = 320;
        this.vHeight = 200;

        this.scaleX = 1;
        this.scaleY = 1;

        // Setup starfield
        this.stars = [];
        for (let i = 0; i < 100; i++) {
            this.stars.push({
                x: Math.random() * this.vWidth,
                y: Math.random() * this.vHeight,
                speed: 0.1 + Math.random() * 0.5,
                size: 0.5 + Math.random() * 1.5,
                color: Math.random() > 0.5 ? '#fff' : '#00f0ff'
            });
        }

        this.resize();
        window.addEventListener('resize', () => this.resize());

        // Colors for brick types 1-5
        this.brickColors = {
            1: '#ff0055', // Neon Pink
            2: '#ffaa00', // Neon Orange
            3: '#fffa00', // Neon Yellow
            4: '#00ff66', // Neon Green
            5: '#00f0ff', // Neon Cyan
            6: '#a020f0', // Neon Purple
            7: '#ff0000'  // Neon Red
        };

        // Color names for HUD display
        this.colorNames = {
            1: 'PINK',
            2: 'ORANGE',
            3: 'YELLOW',
            4: 'GREEN',
            5: 'CYAN',
            6: 'PURPLE',
            7: 'RED'
        };

        // Smooth visual interpolation
        this.smoothState = {
            ballX: null, ballY: null, paddleX: null
        };

        // Ball color trail history for trail effect
        this.ballTrail = [];
    }

    resize() {
        const container = document.getElementById('game-container');
        const rect = container.getBoundingClientRect();

        this.bgCanvas.width = rect.width;
        this.bgCanvas.height = rect.height;
        this.gameCanvas.width = rect.width;
        this.gameCanvas.height = rect.height;

        this.scaleX = rect.width / this.vWidth;
        this.scaleY = rect.height / this.vHeight;

        this.drawBackground();
    }

    drawBackground() {
        this.bgCtx.clearRect(0, 0, this.bgCanvas.width, this.bgCanvas.height);

        // Draw cyber grid
        this.bgCtx.strokeStyle = 'rgba(0, 240, 255, 0.05)';
        this.bgCtx.lineWidth = 1;
        this.bgCtx.beginPath();
        const gw = 40 * this.scaleX;
        const gh = 40 * this.scaleY;
        for (let x = 0; x < this.bgCanvas.width; x += gw) { this.bgCtx.moveTo(x, 0); this.bgCtx.lineTo(x, this.bgCanvas.height); }
        for (let y = 0; y < this.bgCanvas.height; y += gh) { this.bgCtx.moveTo(0, y); this.bgCtx.lineTo(this.bgCanvas.width, y); }
        this.bgCtx.stroke();

        // Update & draw stars
        this.bgCtx.fillStyle = '#fff';
        for (const star of this.stars) {
            star.y += star.speed;
            if (star.y > this.vHeight) star.y = 0;

            this.bgCtx.globalAlpha = star.speed;
            this.bgCtx.fillStyle = star.color;
            this.bgCtx.beginPath();
            this.bgCtx.arc(star.x * this.scaleX, star.y * this.scaleY, star.size * Math.max(this.scaleX, this.scaleY) * 0.5, 0, Math.PI * 2);
            this.bgCtx.fill();
        }
    }

    render(state, particles) {
        // Clear frame
        this.ctx.clearRect(0, 0, this.gameCanvas.width, this.gameCanvas.height);

        // Draw background animation
        this.drawBackground();

        if (!state) return;

        // Apply interpolation for smooth visuals
        if (this.smoothState.ballX === null || Math.abs(this.smoothState.ballX - state.ball.x) > 30) {
            // Snap to state if too far (e.g. death/reset)
            this.smoothState.ballX = state.ball.x;
            this.smoothState.ballY = state.ball.y;
            this.smoothState.paddleX = state.paddle.x;
        } else {
            // LERP
            this.smoothState.ballX += (state.ball.x - this.smoothState.ballX) * 0.35;
            this.smoothState.ballY += (state.ball.y - this.smoothState.ballY) * 0.35;
            this.smoothState.paddleX += (state.paddle.x - this.smoothState.paddleX) * 0.35;
        }

        // Draw Bricks
        this.drawBricks(state.bricks);

        // Draw Powerup
        if (state.powerup && state.powerup.active) {
            this.drawPowerup(state.powerup.x, state.powerup.y, state.powerup.type);
        }

        // Draw Paddle
        this.drawPaddle(this.smoothState.paddleX, state.paddle.width);

        // Draw Ball with color
        const ballColor = this.brickColors[state.ball.color] || '#ffffff';
        this.drawBall(this.smoothState.ballX, this.smoothState.ballY, ballColor);

        // Draw ball color indicator
        this.drawBallColorIndicator(state.ball.color);

        // Draw Particles
        if (particles) {
            particles.draw(this.ctx, this.scaleX, this.scaleY);
        }
    }

    drawBricks(bricks) {
        const cols = 10;
        const rows = 5;
        const brickW = 30;
        const brickH = 10;
        const startX = 10;
        const startY = 20;

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const idx = r * cols + c;
                const type = bricks[idx];

                if (type === 0) continue; // Destroyed

                const x = startX + c * brickW;
                const y = startY + r * brickH;

                const rx = x * this.scaleX;
                const ry = y * this.scaleY;
                const rw = (brickW - 2) * this.scaleX; // -2 for gap
                const rh = (brickH - 2) * this.scaleY;

                this.ctx.save();

                if (type >= 1 && type <= 5) {
                    // Colored brick
                    const color = this.brickColors[type];
                    this.ctx.fillStyle = color;
                    this.ctx.shadowBlur = 15;
                    this.ctx.shadowColor = color;
                    this.ctx.fillRect(rx, ry, rw, rh);

                    // Glass highlight
                    const grad = this.ctx.createLinearGradient(rx, ry, rx, ry + rh);
                    grad.addColorStop(0, 'rgba(255,255,255,0.6)');
                    grad.addColorStop(0.3, 'rgba(255,255,255,0.1)');
                    grad.addColorStop(1, 'rgba(0,0,0,0.3)');
                    this.ctx.fillStyle = grad;
                    this.ctx.fillRect(rx, ry, rw, rh);

                    // Small color dot indicator in center
                    this.ctx.shadowBlur = 0;
                    this.ctx.fillStyle = 'rgba(255,255,255,0.8)';
                    this.ctx.beginPath();
                    this.ctx.arc(rx + rw / 2, ry + rh / 2, rh * 0.15, 0, Math.PI * 2);
                    this.ctx.fill();
                } else if (type === 6) {
                    // Unbreakable brick
                    const grad = this.ctx.createLinearGradient(rx, ry, rx, ry + rh);
                    grad.addColorStop(0, '#555');
                    grad.addColorStop(0.5, '#333');
                    grad.addColorStop(1, '#222');
                    this.ctx.fillStyle = grad;
                    this.ctx.fillRect(rx, ry, rw, rh);

                    // Steel cross pattern
                    this.ctx.strokeStyle = '#666';
                    this.ctx.lineWidth = 1.5;
                    this.ctx.beginPath();
                    this.ctx.moveTo(rx + 2, ry + 2);
                    this.ctx.lineTo(rx + rw - 2, ry + rh - 2);
                    this.ctx.moveTo(rx + rw - 2, ry + 2);
                    this.ctx.lineTo(rx + 2, ry + rh - 2);
                    this.ctx.stroke();

                    // Border
                    this.ctx.strokeStyle = '#777';
                    this.ctx.lineWidth = 2;
                    this.ctx.strokeRect(rx, ry, rw, rh);
                }

                this.ctx.restore();
            }
        }
    }

    drawPaddle(x, width) {
        const y = 180;
        const h = 5;

        const rx = x * this.scaleX;
        const ry = y * this.scaleY;
        const rw = width * this.scaleX;
        const rh = h * this.scaleY;

        this.ctx.save();

        // Glow
        this.ctx.shadowBlur = 15;
        this.ctx.shadowColor = '#00f0ff';

        // Gradient
        const grad = this.ctx.createLinearGradient(rx, ry, rx, ry + rh);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.5, '#00f0ff');
        grad.addColorStop(1, '#0088aa');

        this.ctx.fillStyle = grad;

        // Rounded rect for paddle
        this.ctx.beginPath();
        this.ctx.roundRect(rx, ry, rw, rh, rh / 2);
        this.ctx.fill();

        this.ctx.restore();
    }

    drawBall(x, y, color) {
        const radius = 3;

        const rx = x * this.scaleX;
        const ry = y * this.scaleY;
        const r = radius * Math.min(this.scaleX, this.scaleY);

        // Update trail
        this.ballTrail.push({ x: rx, y: ry, color: color, alpha: 0.8 });
        if (this.ballTrail.length > 12) this.ballTrail.shift();

        this.ctx.save();

        // Draw trail
        for (let i = 0; i < this.ballTrail.length - 1; i++) {
            const t = this.ballTrail[i];
            const trailAlpha = (i / this.ballTrail.length) * 0.3;
            const trailR = r * (0.3 + (i / this.ballTrail.length) * 0.5);
            this.ctx.globalAlpha = trailAlpha;
            this.ctx.fillStyle = t.color;
            this.ctx.beginPath();
            this.ctx.arc(t.x, t.y, trailR, 0, Math.PI * 2);
            this.ctx.fill();
        }

        this.ctx.globalAlpha = 1;

        // Intense glow with ball color
        this.ctx.shadowBlur = 25;
        this.ctx.shadowColor = color;

        // Outer aura
        this.ctx.fillStyle = color;
        this.ctx.globalAlpha = 0.4;
        this.ctx.beginPath();
        this.ctx.arc(rx, ry, r * 3.0, 0, Math.PI * 2);
        this.ctx.fill();

        // Core
        this.ctx.globalAlpha = 1;
        this.ctx.fillStyle = '#ffffff';
        this.ctx.beginPath();
        this.ctx.arc(rx, ry, r, 0, Math.PI * 2);
        this.ctx.fill();

        // Inner color ring
        this.ctx.fillStyle = color;
        this.ctx.globalAlpha = 0.7;
        this.ctx.beginPath();
        this.ctx.arc(rx, ry, r * 1.5, 0, Math.PI * 2);
        this.ctx.fill();

        // Bright white center
        this.ctx.globalAlpha = 1;
        this.ctx.fillStyle = '#ffffff';
        this.ctx.beginPath();
        this.ctx.arc(rx, ry, r * 0.6, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.restore();
    }

    drawBallColorIndicator(colorType) {
        // Draw a small HUD indicator showing the current ball color
        const color = this.brickColors[colorType] || '#fff';
        const name = this.colorNames[colorType] || '???';

        const cx = this.gameCanvas.width / 2;
        const y = this.gameCanvas.height - 12 * this.scaleY;

        this.ctx.save();

        // Background pill
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        this.ctx.beginPath();
        this.ctx.roundRect(cx - 50 * this.scaleX, y - 4 * this.scaleY, 100 * this.scaleX, 8 * this.scaleY, 4);
        this.ctx.fill();

        // Color dot
        this.ctx.shadowBlur = 8;
        this.ctx.shadowColor = color;
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.arc(cx - 35 * this.scaleX, y, 3 * Math.min(this.scaleX, this.scaleY), 0, Math.PI * 2);
        this.ctx.fill();

        // Text
        this.ctx.shadowBlur = 0;
        this.ctx.fillStyle = color;
        this.ctx.font = `bold ${Math.round(5 * this.scaleY)}px 'Orbitron', sans-serif`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(`BALL: ${name}`, cx + 5 * this.scaleX, y);

        this.ctx.restore();
    }

    drawPowerup(x, y, type) {
        const size = 6;
        const rx = x * this.scaleX;
        const ry = y * this.scaleY;
        const s = size * Math.min(this.scaleX, this.scaleY);

        this.ctx.save();

        const pulse = (Math.sin(Date.now() / 100) + 1) / 2;

        let color = '#fff';
        let icon = '?';

        if (type === 1) { color = '#00ff66'; icon = 'W'; }
        if (type === 2) { color = '#00f0ff'; icon = 'S'; }
        if (type === 3) { color = '#ff0055'; icon = 'L'; }
        if (type === 4) { color = '#fffa00'; icon = 'M'; }

        this.ctx.shadowBlur = 10 + (pulse * 10);
        this.ctx.shadowColor = color;
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 2;

        this.ctx.beginPath();
        this.ctx.moveTo(rx, ry - s);
        this.ctx.lineTo(rx + s, ry);
        this.ctx.lineTo(rx, ry + s);
        this.ctx.lineTo(rx - s, ry);
        this.ctx.closePath();
        this.ctx.stroke();

        this.ctx.fillStyle = `rgba(${this.hexToRgb(color)}, 0.3)`;
        this.ctx.fill();

        this.ctx.shadowBlur = 0;
        this.ctx.fillStyle = color;
        this.ctx.font = `bold ${s}px 'Orbitron'`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(icon, rx, ry);

        this.ctx.restore();
    }

    hexToRgb(hex) {
        var result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ?
            `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` :
            '255, 255, 255';
    }
}
