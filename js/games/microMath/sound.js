export class SoundEngine {
    ctx = null;
    muted = false;
    engineOsc = null;
    engineGain = null;
    engineRunning = false;
    setMuted(muted) {
        this.muted = muted;
        if (muted) {
            this.stopEngine();
        }
    }
    isMuted() {
        return this.muted;
    }
    unlock() {
        if (typeof window === 'undefined')
            return;
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx)
                return;
            try {
                this.ctx = new AudioCtx();
            }
            catch {
                return;
            }
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => { });
        }
    }
    startEngine() {
        if (this.muted || this.engineRunning || !this.ctx)
            return;
        try {
            const osc = this.ctx.createOscillator();
            const filter = this.ctx.createBiquadFilter();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.value = 68;
            filter.type = 'lowpass';
            filter.frequency.value = 260;
            gain.gain.value = 0.0001;
            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            this.engineOsc = osc;
            this.engineGain = gain;
            this.engineRunning = true;
        }
        catch {
            // Ignore audio errors
        }
    }
    updateEngine(speedRatio, boost, active) {
        if (!this.ctx || !this.engineRunning || !this.engineOsc || !this.engineGain)
            return;
        const now = this.ctx.currentTime;
        if (this.muted || !active) {
            this.engineGain.gain.setTargetAtTime(0.0001, now, 0.05);
            return;
        }
        const clamped = Math.max(0, Math.min(1.4, speedRatio));
        const targetFreq = 62 + clamped * 118 + (boost ? 32 : 0);
        const targetGain = 0.022 + Math.min(1, clamped) * 0.032 + (boost ? 0.012 : 0);
        this.engineOsc.frequency.setTargetAtTime(targetFreq, now, 0.06);
        this.engineGain.gain.setTargetAtTime(targetGain, now, 0.06);
    }
    stopEngine() {
        if (!this.engineRunning)
            return;
        try {
            this.engineOsc?.stop();
            this.engineOsc?.disconnect();
            this.engineGain?.disconnect();
        }
        catch {
            // Ignore
        }
        this.engineOsc = null;
        this.engineGain = null;
        this.engineRunning = false;
    }
    playTone(freq, endFreq, duration, type, volume, delay = 0) {
        if (this.muted || !this.ctx)
            return;
        try {
            const now = this.ctx.currentTime + delay;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, now);
            if (endFreq !== freq) {
                osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
            }
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.linearRampToValueAtTime(volume, now + 0.012);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + duration + 0.02);
        }
        catch {
            // Ignore
        }
    }
    playCountdown(go) {
        if (go) {
            this.playTone(660, 880, 0.22, 'triangle', 0.14, 0);
            this.playTone(880, 1046, 0.28, 'sine', 0.1, 0.04);
        }
        else {
            this.playTone(440, 420, 0.12, 'triangle', 0.1, 0);
        }
    }
    playCorrectGate(streak) {
        const pitchLift = Math.min(200, Math.max(0, streak - 1) * 32);
        this.playTone(523 + pitchLift, 523 + pitchLift, 0.11, 'triangle', 0.12, 0);
        this.playTone(659 + pitchLift, 659 + pitchLift, 0.12, 'triangle', 0.12, 0.06);
        this.playTone(784 + pitchLift, 1046 + pitchLift, 0.22, 'sine', 0.13, 0.12);
    }
    playWrongGate() {
        this.playTone(210, 130, 0.2, 'sawtooth', 0.08, 0);
        this.playTone(165, 95, 0.24, 'square', 0.05, 0.08);
    }
    playBump(intensity) {
        const v = 0.03 + Math.min(1, intensity) * 0.07;
        const jitter = 0.92 + Math.random() * 0.16;
        this.playTone(160 * jitter, 65, 0.075, 'triangle', v, 0);
    }
    playLap() {
        this.playTone(587, 587, 0.09, 'triangle', 0.1, 0);
        this.playTone(880, 880, 0.18, 'triangle', 0.11, 0.09);
    }
    playFinish(won) {
        if (won) {
            this.playTone(523, 523, 0.12, 'triangle', 0.13, 0);
            this.playTone(659, 659, 0.12, 'triangle', 0.13, 0.1);
            this.playTone(784, 784, 0.14, 'triangle', 0.13, 0.2);
            this.playTone(1046, 1046, 0.36, 'sine', 0.14, 0.32);
        }
        else {
            this.playTone(440, 440, 0.14, 'triangle', 0.1, 0);
            this.playTone(523, 523, 0.26, 'triangle', 0.1, 0.12);
        }
    }
    playPurchase() {
        this.playTone(740, 740, 0.08, 'sine', 0.11, 0);
        this.playTone(988, 988, 0.09, 'sine', 0.11, 0.06);
        this.playTone(1318, 1318, 0.22, 'triangle', 0.12, 0.12);
    }
}
