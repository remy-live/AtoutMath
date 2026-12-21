export class ParticlePool {
    items;
    cursor = 0;
    constructor(capacity = 240) {
        this.items = Array.from({ length: capacity }, () => ({
            active: false,
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            size: 4,
            life: 0,
            maxLife: 0.5,
            color: '#ffffff',
            alpha: 1,
            drag: 2,
        }));
    }
    clear() {
        for (let i = 0; i < this.items.length; i++) {
            this.items[i].active = false;
        }
        this.cursor = 0;
    }
    spawn(x, y, vx, vy, size, maxLife, color, alpha = 1, drag = 2.4) {
        const p = this.items[this.cursor];
        this.cursor = (this.cursor + 1) % this.items.length;
        p.active = true;
        p.x = x;
        p.y = y;
        p.vx = vx;
        p.vy = vy;
        p.size = size;
        p.life = maxLife;
        p.maxLife = maxLife;
        p.color = color;
        p.alpha = alpha;
        p.drag = drag;
    }
    burst(x, y, count, colors, speedMin, speedMax, sizeMin, sizeMax) {
        for (let i = 0; i < count; i++) {
            const a = Math.random() * Math.PI * 2;
            const spd = speedMin + Math.random() * (speedMax - speedMin);
            const sz = sizeMin + Math.random() * (sizeMax - sizeMin);
            const col = colors[i % colors.length];
            this.spawn(x, y, Math.cos(a) * spd, Math.sin(a) * spd, sz, 0.35 + Math.random() * 0.45, col, 0.95, 2.8);
        }
    }
    update(dt) {
        for (let i = 0; i < this.items.length; i++) {
            const p = this.items[i];
            if (!p.active)
                continue;
            p.life -= dt;
            if (p.life <= 0) {
                p.active = false;
                continue;
            }
            const damp = Math.exp(-p.drag * dt);
            p.vx *= damp;
            p.vy *= damp;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
        }
    }
}
export class SkidPool {
    items;
    cursor = 0;
    constructor(capacity = 260) {
        this.items = Array.from({ length: capacity }, () => ({
            active: false,
            x1: 0,
            y1: 0,
            x2: 0,
            y2: 0,
            life: 0,
            color: 'rgba(20, 20, 22, 0.28)',
        }));
    }
    clear() {
        for (let i = 0; i < this.items.length; i++) {
            this.items[i].active = false;
        }
        this.cursor = 0;
    }
    add(x1, y1, x2, y2, color = 'rgba(18, 20, 24, 0.28)') {
        const s = this.items[this.cursor];
        this.cursor = (this.cursor + 1) % this.items.length;
        s.active = true;
        s.x1 = x1;
        s.y1 = y1;
        s.x2 = x2;
        s.y2 = y2;
        s.life = 4.5;
        s.color = color;
    }
    update(dt) {
        for (let i = 0; i < this.items.length; i++) {
            const s = this.items[i];
            if (!s.active)
                continue;
            s.life -= dt;
            if (s.life <= 0)
                s.active = false;
        }
    }
}
