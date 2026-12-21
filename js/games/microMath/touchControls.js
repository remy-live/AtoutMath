/**
 * Tracks all simultaneous touch/pointer inputs for driving controls so multiple
 * fingers can steer, accelerate/brake, and slide seamlessly across pads without
 * one finger cancelling another.
 */
export class MultiTouchController {
    entries = new Map();
    seq = 0;
    press(pointerId, action) {
        const existing = this.entries.get(pointerId);
        if (existing && existing.action === action) {
            return this.getState();
        }
        this.seq += 1;
        this.entries.set(pointerId, { action, seq: this.seq });
        return this.getState();
    }
    release(pointerId) {
        if (!this.entries.delete(pointerId)) {
            return this.getState();
        }
        return this.getState();
    }
    has(pointerId) {
        return this.entries.has(pointerId);
    }
    clear() {
        this.entries.clear();
        return this.getState();
    }
    getState() {
        let latestSteer = null;
        let latestPedal = null;
        for (const entry of this.entries.values()) {
            if (entry.action === 'left' || entry.action === 'right') {
                if (!latestSteer || entry.seq > latestSteer.seq) {
                    latestSteer = entry;
                }
            }
            else {
                if (!latestPedal || entry.seq > latestPedal.seq) {
                    latestPedal = entry;
                }
            }
        }
        return {
            left: latestSteer?.action === 'left',
            right: latestSteer?.action === 'right',
            up: latestPedal?.action === 'up',
            down: latestPedal?.action === 'down',
        };
    }
}
/**
 * Maps a horizontal pointer coordinate inside a continuous Steering Rocker Pad
 * to 'left' or 'right' with zero dead gap in the center.
 */
export function resolveSteerFromPoint(clientX, rect) {
    const mid = rect.left + rect.width * 0.5;
    return clientX < mid ? 'left' : 'right';
}
/**
 * Maps a horizontal pointer coordinate inside a Pedals Pad (Brake | Accelerate)
 * to 'down' (left 38%) or 'up' (right 62%).
 */
export function resolvePedalFromPoint(clientX, rect) {
    const split = rect.left + rect.width * 0.38;
    return clientX < split ? 'down' : 'up';
}
