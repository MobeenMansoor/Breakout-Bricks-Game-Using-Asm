class ParticleSystem {
    constructor() {
        this.particles = [];
        this.maxParticles = 500; // Object pool size
        
        // Pre-allocate pool
        for (let i = 0; i < this.maxParticles; i++) {
            this.particles.push({
                active: false,
                x: 0, y: 0,
                vx: 0, vy: 0,
                life: 0, maxLife: 0,
                color: '#fff',
                size: 1,
                type: 'normal'
            });
        }
    }

    spawn(x, y, vx, vy, life, color, size, type = 'normal') {
        // Find inactive particle
        for (let i = 0; i < this.maxParticles; i++) {
            if (!this.particles[i].active) {
                const p = this.particles[i];
                p.active = true;
                p.x = x;
                p.y = y;
                p.vx = vx;
                p.vy = vy;
                p.life = life;
                p.maxLife = life;
                p.color = color;
                p.size = size;
                p.type = type;
                return;
            }
        }
    }

    brickExplosion(x, y, color) {
        const count = 10 + Math.random() * 10;
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1 + Math.random() * 4;
            const size = 1 + Math.random() * 3;
            const life = 20 + Math.random() * 30;
            
            this.spawn(
                x, y,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                life,
                color,
                size,
                'spark'
            );
        }
    }

    paddleHit(x, y) {
        const count = 5 + Math.random() * 5;
        for (let i = 0; i < count; i++) {
            const angle = Math.PI + (Math.random() * Math.PI); // Upwards arc
            const speed = 2 + Math.random() * 3;
            const size = 1 + Math.random() * 2;
            
            this.spawn(
                x, y,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                15 + Math.random() * 15,
                '#00f0ff',
                size,
                'glow'
            );
        }
    }

    wallHit(x, y) {
        const count = 3 + Math.random() * 3;
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1 + Math.random() * 2;
            
            this.spawn(
                x, y,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                10 + Math.random() * 10,
                '#ffffff',
                1.5,
                'spark'
            );
        }
    }

    update() {
        for (let i = 0; i < this.maxParticles; i++) {
            const p = this.particles[i];
            if (!p.active) continue;

            p.x += p.vx;
            p.y += p.vy;
            p.life--;

            if (p.type === 'spark') {
                p.vy += 0.1; // gravity
            }

            if (p.life <= 0) {
                p.active = false;
            }
        }
    }

    draw(ctx, scaleX, scaleY) {
        // We draw in virtual coordinates (320x200), scaled up
        for (let i = 0; i < this.maxParticles; i++) {
            const p = this.particles[i];
            if (!p.active) continue;

            const alpha = p.life / p.maxLife;
            
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            
            if (p.type === 'glow') {
                ctx.shadowBlur = 10 * scaleX;
                ctx.shadowColor = p.color;
            }
            
            // Draw particle
            ctx.beginPath();
            ctx.arc(p.x * scaleX, p.y * scaleY, p.size * Math.max(scaleX, scaleY), 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
        }
    }
}
