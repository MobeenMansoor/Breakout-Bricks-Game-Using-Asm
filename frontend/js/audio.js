class AudioSystem {
    constructor() {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.enabled = false;
        
        // Resume audio context on first interaction (browser policy)
        const resumeAudio = () => {
            if (this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
            this.enabled = true;
            document.removeEventListener('keydown', resumeAudio);
            document.removeEventListener('click', resumeAudio);
        };
        
        document.addEventListener('keydown', resumeAudio);
        document.addEventListener('click', resumeAudio);
    }

    playTone(freq, type, duration, vol = 0.1, sweep = 0) {
        if (!this.enabled) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        
        if (sweep !== 0) {
            osc.frequency.exponentialRampToValueAtTime(
                freq * sweep, 
                this.ctx.currentTime + duration
            );
        }

        gain.gain.setValueAtTime(vol, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }

    playNoise(duration, vol = 0.1) {
        if (!this.enabled) return;

        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(vol, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

        // Simple lowpass filter for explosion sound
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1000, this.ctx.currentTime);
        filter.frequency.linearRampToValueAtTime(100, this.ctx.currentTime + duration);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start();
    }

    playPaddleHit() {
        this.playTone(150, 'square', 0.1, 0.1);
    }

    playWallHit() {
        this.playTone(400, 'sine', 0.05, 0.1);
    }

    playBrickHit(row) {
        // Higher pitch for higher rows
        const baseFreq = 300;
        const freq = baseFreq + ((5 - row) * 100);
        this.playTone(freq, 'sine', 0.1, 0.1);
        this.playNoise(0.1, 0.05); // Add a little crunch
    }

    playToughBrickHit() {
        this.playTone(200, 'square', 0.05, 0.1);
    }

    playDie() {
        this.playTone(200, 'sawtooth', 0.5, 0.2, 0.2); // sweep down
    }

    playPowerup() {
        // Arpeggio
        setTimeout(() => this.playTone(400, 'sine', 0.1, 0.1), 0);
        setTimeout(() => this.playTone(500, 'sine', 0.1, 0.1), 50);
        setTimeout(() => this.playTone(600, 'sine', 0.1, 0.1), 100);
        setTimeout(() => this.playTone(800, 'sine', 0.2, 0.1), 150);
    }
}
