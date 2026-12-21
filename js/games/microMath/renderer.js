import { DECORS, resolveDecorTheme } from './decors.js';
import { dessinerTexteMaths } from './texteCanvas.js';
export class TrackRenderer {
    bakedCanvas = null;
    bakedTrackId = null;
    bakeTrack(track, decorId = 'ensoleille') {
        // `cle` : deux quartiers de même nom (deux étapes, deux plans) ne
        // partagent pas leur dessin.
        const cacheKey = `${track.theme.id}:${decorId}:${track.streetMap?.placeTitle ?? ''}:${track.cle ?? ''}`;
        if (this.bakedTrackId === cacheKey && this.bakedCanvas)
            return;
        const canvas = document.createElement('canvas');
        canvas.width = track.worldWidth;
        canvas.height = track.worldHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx)
            return;
        const effTrack = {
            ...track,
            theme: resolveDecorTheme(track.theme, decorId),
        };
        this.drawTableSurface(ctx, effTrack, decorId);
        // EN VILLE, PAS DE BOUCLE À DESSINER : les rues sont le décor.
        if (!effTrack.libre) {
            this.drawTrackSurface(ctx, effTrack);
            this.drawStartFinishLine(ctx, effTrack);
            this.drawTrackSideDetails(ctx, effTrack, decorId);
        }
        for (const prop of effTrack.props) {
            this.drawProp(ctx, prop);
        }
        const overlayTint = DECORS[decorId].overlayTint;
        if (overlayTint && effTrack.theme.pattern !== 'street') {
            ctx.fillStyle = overlayTint;
            ctx.fillRect(0, 0, effTrack.worldWidth, effTrack.worldHeight);
        }
        this.bakedCanvas = canvas;
        this.bakedTrackId = cacheKey;
    }
    drawTableSurface(ctx, track, decorId) {
        const { worldWidth: w, worldHeight: h, theme } = track;
        ctx.fillStyle = theme.deskColor;
        ctx.fillRect(0, 0, w, h);
        if (theme.pattern === 'street' && track.streetMap) {
            this.drawStreetBackdrop(ctx, track, decorId);
            return;
        }
        if (theme.pattern === 'wood') {
            // Subtle oak planks and warm wood grain
            const plankH = 220;
            for (let y = 0; y < h; y += plankH) {
                ctx.fillStyle = (Math.floor(y / plankH) % 2 === 0) ? 'rgba(255,255,255,0.035)' : 'rgba(65,35,12,0.045)';
                ctx.fillRect(0, y, w, plankH);
                ctx.fillStyle = 'rgba(72, 42, 16, 0.16)';
                ctx.fillRect(0, y, w, 2);
            }
            ctx.strokeStyle = 'rgba(92, 52, 22, 0.08)';
            ctx.lineWidth = 2;
            for (let i = 0; i < 95; i++) {
                const y = (i / 95) * h;
                ctx.beginPath();
                ctx.moveTo(0, y);
                for (let x = 0; x <= w; x += 160) {
                    ctx.lineTo(x, y + Math.sin(x * 0.002 + i * 1.1) * 9);
                }
                ctx.stroke();
            }
            // Subtle sunlit desk corner glow
            const sun = ctx.createRadialGradient(w * 0.25, h * 0.2, 80, w * 0.45, h * 0.45, w * 0.72);
            sun.addColorStop(0, 'rgba(255, 240, 200, 0.18)');
            sun.addColorStop(1, 'rgba(60, 32, 12, 0.18)');
            ctx.fillStyle = sun;
            ctx.fillRect(0, 0, w, h);
        }
        else if (theme.pattern === 'mat') {
            // Self-healing green drafting/cutting mat grid
            const small = 40;
            const big = 200;
            ctx.strokeStyle = 'rgba(232, 248, 240, 0.09)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let x = 0; x <= w; x += small) {
                ctx.moveTo(x, 0);
                ctx.lineTo(x, h);
            }
            for (let y = 0; y <= h; y += small) {
                ctx.moveTo(0, y);
                ctx.lineTo(w, y);
            }
            ctx.stroke();
            ctx.strokeStyle = 'rgba(232, 248, 240, 0.22)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (let x = 0; x <= w; x += big) {
                ctx.moveTo(x, 0);
                ctx.lineTo(x, h);
            }
            for (let y = 0; y <= h; y += big) {
                ctx.moveTo(0, y);
                ctx.lineTo(w, y);
            }
            ctx.stroke();
            // Ruler ticks along mat border
            ctx.fillStyle = 'rgba(241, 245, 249, 0.42)';
            ctx.font = '700 18px ui-monospace, Menlo, Consolas, monospace';
            for (let x = 200; x < w; x += 200) {
                ctx.fillText(`${x / 20}`, x + 6, 44);
            }
        }
        else if (theme.pattern === 'herbe') {
            // LA COUR DE RÉCRÉ : une pelouse tondue en bandes, des touffes plus
            // claires, quelques fleurs, et une marelle peinte dans un coin.
            const bande = 180;
            for (let x = 0; x < w; x += bande) {
                ctx.fillStyle = (Math.floor(x / bande) % 2 === 0) ? 'rgba(255,255,255,0.05)' : 'rgba(20,60,20,0.06)';
                ctx.fillRect(x, 0, bande, h);
            }
            let s = 7;
            const hasard = () => { s = (1664525 * s + 1013904223) >>> 0; return s / 0xffffffff; };
            for (let i = 0; i < 900; i++) {
                const x = hasard() * w;
                const y = hasard() * h;
                ctx.fillStyle = 'rgba(160, 210, 120, 0.22)';
                ctx.beginPath();
                ctx.ellipse(x, y, 10 + hasard() * 14, 5 + hasard() * 6, hasard() * 3, 0, Math.PI * 2);
                ctx.fill();
            }
            const fleurs = ['#fde047', '#f9fafb', '#f472b6', '#fb923c'];
            for (let i = 0; i < 260; i++) {
                const x = hasard() * w;
                const y = hasard() * h;
                ctx.fillStyle = fleurs[i % fleurs.length];
                ctx.beginPath();
                ctx.arc(x, y, 4, 0, Math.PI * 2);
                ctx.fill();
            }
            // La marelle : TERRE, 1 à 8, CIEL.
            ctx.save();
            ctx.translate(w - 420, h - 330);
            ctx.rotate(-0.12);
            ctx.strokeStyle = 'rgba(255,255,255,0.85)';
            ctx.lineWidth = 6;
            ctx.fillStyle = 'rgba(255,255,255,0.9)';
            ctx.font = '800 34px Outfit, system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const cases = [[0, 0, '1'], [0, -90, '2'], [-45, -180, '3'], [45, -180, '4'], [0, -270, '5'], [-45, -360, '6'], [45, -360, '7'], [0, -450, '8']];
            for (const [cx, cy, n] of cases) {
                const larg = (n === '3' || n === '4' || n === '6' || n === '7') ? 90 : 90;
                ctx.strokeRect(cx - larg / 2, cy - 45, larg, 90);
                ctx.fillText(n, cx, cy);
            }
            ctx.beginPath();
            ctx.arc(0, -540, 60, Math.PI, 0);
            ctx.stroke();
            ctx.fillText('CIEL', 0, -555);
            ctx.restore();
        }
        else {
            // Warm graph-paper craft mat
            const step = 64;
            ctx.strokeStyle = 'rgba(59, 130, 246, 0.11)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            for (let x = 0; x <= w; x += step) {
                ctx.moveTo(x, 0);
                ctx.lineTo(x, h);
            }
            for (let y = 0; y <= h; y += step) {
                ctx.moveTo(0, y);
                ctx.lineTo(w, y);
            }
            ctx.stroke();
            const grad = ctx.createRadialGradient(w * 0.5, h * 0.3, 120, w * 0.5, h * 0.5, w * 0.72);
            grad.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
            grad.addColorStop(1, 'rgba(130, 98, 55, 0.14)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);
        }
    }
    drawStreetBackdrop(ctx, track, decorId) {
        const map = track.streetMap;
        const d = DECORS[decorId];
        const { worldWidth: w, worldHeight: h } = track;
        ctx.fillStyle = d.streetBg;
        ctx.fillRect(0, 0, w, h);
        // Subtle city block grid texture
        ctx.strokeStyle = decorId === 'retro' ? 'rgba(186, 230, 253, 0.14)' : 'rgba(120, 108, 90, 0.08)';
        ctx.lineWidth = 1;
        for (let x = 0; x < w; x += 80) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
            ctx.stroke();
        }
        for (let y = 0; y < h; y += 80) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
        }
        // Parks & green squares + miniature trees
        for (const poly of map.parks) {
            ctx.beginPath();
            poly.points.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.closePath();
            ctx.fillStyle = d.parkFill;
            ctx.fill();
            ctx.strokeStyle = d.parkStroke;
            ctx.lineWidth = 2;
            ctx.stroke();
            // Scatter charming miniature trees inside each park
            let cx = 0;
            let cy = 0;
            for (const p of poly.points) {
                cx += p.x;
                cy += p.y;
            }
            if (poly.points.length >= 3) {
                cx /= poly.points.length;
                cy /= poly.points.length;
                const treeColor = decorId === 'nuit' ? '#14532d' : decorId === 'retro' ? '#0284c7' : '#3f8f4e';
                const treeLight = decorId === 'nuit' ? '#22c55e' : decorId === 'retro' ? '#7dd3fc' : '#7bc47f';
                for (const p of poly.points.slice(0, 5)) {
                    const tx = cx * 0.55 + p.x * 0.45;
                    const ty = cy * 0.55 + p.y * 0.45;
                    ctx.fillStyle = 'rgba(0,0,0,0.16)';
                    ctx.beginPath();
                    ctx.arc(tx + 3, ty + 4, 14, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = treeColor;
                    ctx.beginPath();
                    ctx.arc(tx, ty, 14, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = treeLight;
                    ctx.beginPath();
                    ctx.arc(tx - 3, ty - 3, 7, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }
        // Water bodies
        for (const poly of map.water) {
            ctx.beginPath();
            poly.points.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.closePath();
            ctx.fillStyle = d.waterFill;
            ctx.fill();
            ctx.strokeStyle = d.waterStroke;
            ctx.lineWidth = 2;
            ctx.stroke();
        }
        // Real neighborhood streets (casings + fill)
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        for (const road of map.roads) {
            if (road.points.length < 2)
                continue;
            ctx.beginPath();
            road.points.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            // EN VILLE, DES RUES QU'ON VOIT : l'asphalte et la bordure du
            // circuit, au lieu du trait crème d'un plan (mesuré : crème sur
            // crème, la route ne se distinguait pas des trottoirs).
            ctx.strokeStyle = track.libre ? track.theme.roadEdgeColor : d.streetRoadCasing;
            ctx.lineWidth = road.width + (track.libre ? 14 : 6);
            ctx.stroke();
        }
        for (const road of map.roads) {
            if (road.points.length < 2)
                continue;
            ctx.beginPath();
            road.points.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.strokeStyle = track.libre ? track.theme.roadColor : d.streetRoadFill;
            ctx.lineWidth = road.width;
            ctx.stroke();
        }
        if (track.libre) {
            // La ligne du milieu, en tirets.
            ctx.save();
            ctx.setLineDash([46, 38]);
            ctx.lineCap = 'butt';
            ctx.strokeStyle = track.theme.centerLineColor;
            ctx.lineWidth = 6;
            for (const road of map.roads) {
                ctx.beginPath();
                road.points.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
                ctx.stroke();
            }
            ctx.restore();
        }
        // Buildings with soft cast shadows
        map.buildings.forEach((poly, i) => {
            if (poly.points.length < 3)
                return;
            ctx.save();
            ctx.translate(6, 8);
            ctx.beginPath();
            poly.points.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.closePath();
            ctx.fillStyle = decorId === 'nuit' ? 'rgba(2, 6, 23, 0.45)' : 'rgba(42, 34, 24, 0.18)';
            ctx.fill();
            ctx.restore();
            ctx.beginPath();
            poly.points.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.closePath();
            ctx.fillStyle = d.roofPalette[i % d.roofPalette.length];
            ctx.fill();
            ctx.strokeStyle = d.roofStroke;
            ctx.lineWidth = 2;
            ctx.stroke();
            // Subtle roof skylight/ridge dot for architectural richness
            let rx = 0;
            let ry = 0;
            for (const p of poly.points) {
                rx += p.x;
                ry += p.y;
            }
            rx /= poly.points.length;
            ry /= poly.points.length;
            if (decorId === 'nuit') {
                ctx.fillStyle = i % 3 === 0 ? 'rgba(253, 224, 71, 0.35)' : 'rgba(148, 163, 184, 0.14)';
            }
            else {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
            }
            ctx.beginPath();
            ctx.arc(rx, ry, 5, 0, Math.PI * 2);
            ctx.fill();
        });
        // Street name labels
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '700 20px Outfit, system-ui, sans-serif';
        for (const lbl of map.labels) {
            ctx.save();
            ctx.translate(lbl.x, lbl.y);
            ctx.rotate(lbl.angle);
            ctx.lineWidth = 5;
            ctx.strokeStyle = d.labelStroke;
            ctx.strokeText(lbl.text, 0, 0);
            ctx.fillStyle = d.labelFill;
            ctx.fillText(lbl.text, 0, 0);
            ctx.restore();
        }
    }
    hitTestGateChoice(localX, localY, viewportW, viewportH, track, activeGateId, camX, camY, camZoom) {
        const gate = track.gates.find((g) => g.id === activeGateId);
        if (!gate)
            return null;
        // Convert viewport CSS pixels to world coords
        const worldX = camX + (localX - viewportW / 2) / camZoom;
        const worldY = camY + (localY - viewportH / 2) / camZoom;
        const dx = worldX - gate.x;
        const dy = worldY - gate.y;
        const along = dx * gate.tx + dy * gate.ty;
        const lateral = dx * gate.nx + dy * gate.ny;
        // Generous clickable hit box around the 3 painted answer tiles
        if (along >= -68 && along <= 68 && Math.abs(lateral) <= track.roadHalfWidth + 16) {
            const third = (track.roadHalfWidth * 2) / 3;
            if (lateral < -track.roadHalfWidth + third)
                return 0;
            if (lateral > track.roadHalfWidth - third)
                return 2;
            return 1;
        }
        return null;
    }
    traceCenterline(ctx, track) {
        const pts = track.points;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
            ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.closePath();
    }
    drawTrackSurface(ctx, track) {
        const { roadHalfWidth: rw, outerHalfWidth: ow, theme, points: pts } = track;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        // Outer shoulder drop shadow onto the desk (makes track feel like a thick toy mat!)
        ctx.save();
        ctx.translate(8, 12);
        this.traceCenterline(ctx, track);
        ctx.strokeStyle = 'rgba(28, 18, 10, 0.28)';
        ctx.lineWidth = ow * 2 + 12;
        ctx.stroke();
        ctx.restore();
        // Outer safety guardrail strip (masking tape / cardboard edge)
        this.traceCenterline(ctx, track);
        ctx.strokeStyle = theme.roadEdgeColor;
        ctx.lineWidth = ow * 2 + 8;
        ctx.stroke();
        // Soft shoulder apron
        this.traceCenterline(ctx, track);
        ctx.strokeStyle = theme.deskAccent;
        ctx.lineWidth = ow * 2 - 4;
        ctx.stroke();
        // Alternating racing curbs
        const curbStep = 2;
        const curbWidth = rw * 2 + 28;
        for (let i = 0; i < pts.length; i += curbStep) {
            const a = pts[i];
            const b = pts[(i + curbStep) % pts.length];
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = (Math.floor(i / curbStep) % 2 === 0) ? theme.curbA : theme.curbB;
            ctx.lineWidth = curbWidth;
            ctx.stroke();
        }
        // Main asphalt / slate road surface
        this.traceCenterline(ctx, track);
        ctx.strokeStyle = theme.roadColor;
        ctx.lineWidth = rw * 2;
        ctx.stroke();
        // Subtle asphalt inner sheen
        this.traceCenterline(ctx, track);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.lineWidth = rw * 1.45;
        ctx.stroke();
        // Lane dividers (subtle dashed lines dividing the 3 answer lanes!)
        for (const laneFrac of [-1 / 3, 1 / 3]) {
            const offset = rw * laneFrac;
            ctx.beginPath();
            for (let i = 0; i < pts.length; i++) {
                const p = pts[i];
                const lx = p.x + p.nx * offset;
                const ly = p.y + p.ny * offset;
                if (i === 0)
                    ctx.moveTo(lx, ly);
                else
                    ctx.lineTo(lx, ly);
            }
            ctx.closePath();
            ctx.save();
            ctx.setLineDash([28, 34]);
            ctx.strokeStyle = theme.centerLineColor;
            ctx.lineWidth = 4;
            ctx.stroke();
            ctx.restore();
        }
        // Direction chevrons subtly painted at intervals so players never get lost
        ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
        for (let i = 10; i < pts.length; i += 28) {
            const p = pts[i];
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.angle);
            ctx.beginPath();
            ctx.moveTo(22, 0);
            ctx.lineTo(-10, -24);
            ctx.lineTo(-2, 0);
            ctx.lineTo(-10, 24);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
    }
    drawStartFinishLine(ctx, track) {
        const p = track.points[0];
        const rw = track.roadHalfWidth;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        const cols = 3;
        const rows = 14;
        const cellW = 18;
        const cellH = (rw * 2) / rows;
        for (let c = 0; c < cols; c++) {
            for (let r = 0; r < rows; r++) {
                ctx.fillStyle = (c + r) % 2 === 0 ? '#faf6ee' : '#1b1d22';
                ctx.fillRect((c - cols / 2) * cellW, -rw + r * cellH, cellW, cellH + 0.5);
            }
        }
        ctx.strokeStyle = '#e63946';
        ctx.lineWidth = 4;
        ctx.strokeRect((-cols / 2) * cellW, -rw, cols * cellW, rw * 2);
        ctx.restore();
    }
    drawTrackSideDetails(ctx, track, decorId) {
        const { points, outerHalfWidth } = track;
        const isNight = decorId === 'nuit';
        const isRetro = decorId === 'retro';
        const coneOffset = outerHalfWidth + 18;
        // Alternating miniature roadside cones / streetlamps / flags along the track perimeter
        for (let i = 14; i < points.length; i += 20) {
            const p = points[i];
            for (const side of [-1, 1]) {
                const lx = p.x + p.nx * side * coneOffset;
                const ly = p.y + p.ny * side * coneOffset;
                if (isNight || isRetro) {
                    // Warm glowing miniature lamp halo
                    const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 42);
                    glow.addColorStop(0, isNight ? 'rgba(253, 224, 71, 0.55)' : 'rgba(125, 211, 252, 0.45)');
                    glow.addColorStop(1, 'rgba(0,0,0,0)');
                    ctx.fillStyle = glow;
                    ctx.beginPath();
                    ctx.arc(lx, ly, 42, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = isNight ? '#fef08a' : '#e0f2fe';
                    ctx.strokeStyle = '#0f172a';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.arc(lx, ly, 7, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                }
                else {
                    // Little racing traffic cone with white stripe
                    ctx.fillStyle = 'rgba(0,0,0,0.22)';
                    ctx.beginPath();
                    ctx.arc(lx + 3, ly + 4, 10, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = (Math.floor(i / 20) + (side > 0 ? 1 : 0)) % 2 === 0 ? '#f97316' : '#ef4444';
                    ctx.beginPath();
                    ctx.arc(lx, ly, 10, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#fff9ee';
                    ctx.beginPath();
                    ctx.arc(lx, ly, 5.5, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#f97316';
                    ctx.beginPath();
                    ctx.arc(lx, ly, 2.5, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }
    }
    drawProp(ctx, prop) {
        ctx.save();
        ctx.translate(prop.x, prop.y);
        ctx.rotate(prop.angle);
        ctx.scale(prop.scale, prop.scale);
        // Grounded contact shadow
        ctx.shadowColor = 'rgba(22, 14, 8, 0.34)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetX = 9;
        ctx.shadowOffsetY = 12;
        switch (prop.kind) {
            case 'pencil': {
                const len = 340;
                const thick = 26;
                // Metal ferrule
                ctx.fillStyle = '#cbd5e1';
                ctx.fillRect(-len / 2 - 22, -thick / 2, 22, thick);
                // Pink eraser cap
                ctx.fillStyle = prop.accent ?? '#e07a9c';
                ctx.beginPath();
                ctx.roundRect(-len / 2 - 48, -thick / 2, 28, thick, [8, 0, 0, 8]);
                ctx.fill();
                // Hexagonal wood body
                ctx.fillStyle = prop.color;
                ctx.fillRect(-len / 2, -thick / 2, len, thick);
                ctx.shadowColor = 'transparent';
                ctx.fillStyle = 'rgba(255,255,255,0.22)';
                ctx.fillRect(-len / 2, -thick / 2, len, thick / 3);
                ctx.fillStyle = 'rgba(0,0,0,0.14)';
                ctx.fillRect(-len / 2, thick / 6, len, thick / 3);
                // Sharpened cone
                ctx.fillStyle = '#f2d3a8';
                ctx.beginPath();
                ctx.moveTo(len / 2, -thick / 2);
                ctx.lineTo(len / 2 + 56, 0);
                ctx.lineTo(len / 2, thick / 2);
                ctx.closePath();
                ctx.fill();
                // Graphite tip
                ctx.fillStyle = '#1e293b';
                ctx.beginPath();
                ctx.moveTo(len / 2 + 38, -5);
                ctx.lineTo(len / 2 + 56, 0);
                ctx.lineTo(len / 2 + 38, 5);
                ctx.closePath();
                ctx.fill();
                break;
            }
            case 'eraser': {
                ctx.fillStyle = prop.color;
                ctx.beginPath();
                ctx.roundRect(-58, -32, 116, 64, 10);
                ctx.fill();
                ctx.shadowColor = 'transparent';
                ctx.fillStyle = prop.accent ?? '#3b82f6';
                ctx.beginPath();
                ctx.roundRect(14, -32, 44, 64, [0, 10, 10, 0]);
                ctx.fill();
                ctx.fillStyle = 'rgba(255,255,255,0.2)';
                ctx.fillRect(-46, -24, 92, 10);
                break;
            }
            case 'ruler': {
                const len = 420;
                const w = 68;
                ctx.fillStyle = prop.color;
                ctx.beginPath();
                ctx.roundRect(-len / 2, -w / 2, len, w, 6);
                ctx.fill();
                ctx.shadowColor = 'transparent';
                ctx.strokeStyle = 'rgba(30, 24, 16, 0.55)';
                ctx.lineWidth = 2;
                ctx.font = '700 13px ui-monospace, Menlo, Consolas, monospace';
                ctx.fillStyle = 'rgba(30, 24, 16, 0.65)';
                for (let i = 0; i <= 14; i++) {
                    const rx = -len / 2 + 24 + i * 26;
                    const tickH = i % 2 === 0 ? 18 : 11;
                    ctx.beginPath();
                    ctx.moveTo(rx, -w / 2);
                    ctx.lineTo(rx, -w / 2 + tickH);
                    ctx.stroke();
                    if (i % 2 === 0 && i > 0) {
                        ctx.fillText(`${i}`, rx - 5, -w / 2 + 34);
                    }
                }
                break;
            }
            case 'notebook': {
                const nw = prop.width ?? 320;
                const nh = prop.height ?? 220;
                ctx.fillStyle = prop.color;
                ctx.beginPath();
                ctx.roundRect(-nw / 2, -nh / 2, nw, nh, 8);
                ctx.fill();
                ctx.shadowColor = 'transparent';
                // Ruled lines
                ctx.strokeStyle = 'rgba(59, 130, 246, 0.25)';
                ctx.lineWidth = 1.5;
                for (let y = -nh / 2 + 32; y < nh / 2 - 12; y += 24) {
                    ctx.beginPath();
                    ctx.moveTo(-nw / 2 + 26, y);
                    ctx.lineTo(nw / 2 - 18, y);
                    ctx.stroke();
                }
                // Red margin line
                ctx.strokeStyle = 'rgba(220, 38, 38, 0.45)';
                ctx.beginPath();
                ctx.moveTo(-nw / 2 + 54, -nh / 2 + 12);
                ctx.lineTo(-nw / 2 + 54, nh / 2 - 12);
                ctx.stroke();
                // Spiral rings
                ctx.fillStyle = '#475569';
                for (let y = -nh / 2 + 18; y < nh / 2 - 10; y += 22) {
                    ctx.beginPath();
                    ctx.arc(-nw / 2 + 12, y, 5, 0, Math.PI * 2);
                    ctx.fill();
                }
                // Handwritten doodle equation
                ctx.fillStyle = '#1e3a8a';
                ctx.font = '700 22px Outfit, system-ui, sans-serif';
                ctx.fillText('7 × 8 = 56', -nw / 2 + 70, -nh / 2 + 76);
                ctx.fillText('a² + b² = c²', -nw / 2 + 70, -nh / 2 + 124);
                break;
            }
            case 'coffee': {
                ctx.shadowColor = 'transparent';
                ctx.strokeStyle = 'rgba(92, 48, 22, 0.24)';
                ctx.lineWidth = 11;
                ctx.beginPath();
                ctx.arc(0, 0, 74, 0, Math.PI * 2);
                ctx.stroke();
                ctx.strokeStyle = 'rgba(92, 48, 22, 0.14)';
                ctx.lineWidth = 6;
                ctx.beginPath();
                ctx.arc(16, -12, 68, 0.4, 2.5);
                ctx.stroke();
                break;
            }
            case 'sticky': {
                ctx.fillStyle = prop.color;
                ctx.fillRect(-58, -58, 116, 116);
                ctx.shadowColor = 'transparent';
                ctx.fillStyle = 'rgba(0,0,0,0.06)';
                ctx.fillRect(-58, -58, 116, 22);
                ctx.fillStyle = 'rgba(30, 30, 35, 0.55)';
                ctx.font = '700 18px Outfit, system-ui, sans-serif';
                ctx.fillText('Turbo !', -34, 8);
                break;
            }
            case 'pushpin': {
                ctx.fillStyle = prop.color;
                ctx.beginPath();
                ctx.arc(0, 0, 22, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowColor = 'transparent';
                ctx.fillStyle = 'rgba(255,255,255,0.35)';
                ctx.beginPath();
                ctx.arc(-6, -6, 8, 0, Math.PI * 2);
                ctx.fill();
                break;
            }
            case 'paperclip': {
                ctx.shadowBlur = 6;
                ctx.strokeStyle = prop.color;
                ctx.lineWidth = 6;
                ctx.beginPath();
                ctx.roundRect(-36, -12, 72, 24, 12);
                ctx.stroke();
                ctx.beginPath();
                ctx.roundRect(-24, -7, 46, 14, 7);
                ctx.stroke();
                break;
            }
            case 'setSquare': {
                ctx.fillStyle = prop.color;
                ctx.beginPath();
                ctx.moveTo(-110, 80);
                ctx.lineTo(130, 80);
                ctx.lineTo(-110, -110);
                ctx.closePath();
                ctx.fill();
                ctx.shadowColor = 'transparent';
                ctx.strokeStyle = prop.accent ?? '#0f172a';
                ctx.lineWidth = 2.5;
                ctx.stroke();
                ctx.fillStyle = 'rgba(29, 91, 76, 0.65)';
                ctx.beginPath();
                ctx.moveTo(-78, 52);
                ctx.lineTo(48, 52);
                ctx.lineTo(-78, -48);
                ctx.closePath();
                ctx.fill();
                break;
            }
            case 'compass': {
                ctx.strokeStyle = prop.color;
                ctx.lineWidth = 10;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(0, -80);
                ctx.lineTo(-50, 75);
                ctx.moveTo(0, -80);
                ctx.lineTo(52, 72);
                ctx.stroke();
                ctx.fillStyle = prop.accent ?? '#334155';
                ctx.beginPath();
                ctx.arc(0, -80, 14, 0, Math.PI * 2);
                ctx.fill();
                break;
            }
            case 'domino': {
                ctx.fillStyle = prop.color;
                ctx.beginPath();
                ctx.roundRect(-48, -26, 96, 52, 8);
                ctx.fill();
                ctx.shadowColor = 'transparent';
                ctx.strokeStyle = '#cbd5e1';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(0, -22);
                ctx.lineTo(0, 22);
                ctx.stroke();
                ctx.fillStyle = prop.accent ?? '#1e293b';
                for (const [dx, dy] of [[-28, -12], [-18, 12], [24, 0], [14, -12], [34, 12]]) {
                    ctx.beginPath();
                    ctx.arc(dx, dy, 4.5, 0, Math.PI * 2);
                    ctx.fill();
                }
                break;
            }
            case 'block': {
                ctx.fillStyle = prop.color;
                ctx.beginPath();
                ctx.roundRect(-42, -42, 84, 84, 12);
                ctx.fill();
                ctx.shadowColor = 'transparent';
                ctx.strokeStyle = 'rgba(255,255,255,0.45)';
                ctx.lineWidth = 3;
                ctx.strokeRect(-33, -33, 66, 66);
                ctx.fillStyle = prop.accent ?? '#ffffff';
                ctx.font = '800 44px Outfit, system-ui, sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(prop.label ?? '+', 0, 2);
                break;
            }
            case 'calculator': {
                ctx.fillStyle = prop.color;
                ctx.beginPath();
                ctx.roundRect(-62, -88, 124, 176, 14);
                ctx.fill();
                ctx.shadowColor = 'transparent';
                // Solar strip
                ctx.fillStyle = '#451a03';
                ctx.fillRect(6, -74, 42, 12);
                // LCD Screen
                ctx.fillStyle = '#c6d8b5';
                ctx.beginPath();
                ctx.roundRect(-48, -54, 96, 36, 5);
                ctx.fill();
                ctx.strokeStyle = '#1e293b';
                ctx.lineWidth = 2;
                ctx.stroke();
                ctx.fillStyle = '#1f2937';
                ctx.font = '800 22px ui-monospace, Menlo, Consolas, monospace';
                ctx.textAlign = 'right';
                ctx.textBaseline = 'middle';
                ctx.fillText('42', 40, -35);
                // Key grid
                const btnColors = ['#f1f5f9', '#f1f5f9', '#f1f5f9', '#f59e0b'];
                for (let r = 0; r < 4; r++) {
                    for (let c = 0; c < 4; c++) {
                        const bx = -46 + c * 24;
                        const by = -8 + r * 22;
                        ctx.fillStyle = r === 3 && c === 3 ? '#16a34a' : r === 0 && c === 0 ? '#ef4444' : btnColors[c];
                        ctx.beginPath();
                        ctx.roundRect(bx, by, 18, 16, 4);
                        ctx.fill();
                    }
                }
                break;
            }
            case 'mug': {
                // Handle
                ctx.strokeStyle = prop.color;
                ctx.lineWidth = 14;
                ctx.beginPath();
                ctx.arc(48, 0, 20, -Math.PI / 2, Math.PI / 2);
                ctx.stroke();
                // Outer ceramic cup
                ctx.fillStyle = prop.color;
                ctx.beginPath();
                ctx.arc(0, 0, 52, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowColor = 'transparent';
                // Coffee liquid
                ctx.fillStyle = prop.accent ?? '#5c341a';
                ctx.beginPath();
                ctx.arc(0, 0, 41, 0, Math.PI * 2);
                ctx.fill();
                // Subtle foam swirl & rim shine
                ctx.fillStyle = 'rgba(255, 243, 224, 0.28)';
                ctx.beginPath();
                ctx.ellipse(-10, -8, 18, 10, -0.4, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = 'rgba(255,255,255,0.45)';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(0, 0, 47, -2.4, -0.8);
                ctx.stroke();
                break;
            }
            case 'protractor': {
                ctx.fillStyle = prop.color;
                ctx.beginPath();
                ctx.arc(0, 24, 106, Math.PI, 0, false);
                ctx.closePath();
                ctx.fill();
                ctx.shadowColor = 'transparent';
                ctx.strokeStyle = prop.accent ?? '#1e3a8a';
                ctx.lineWidth = 2.5;
                ctx.stroke();
                // Inner cutout semicircle
                ctx.globalCompositeOperation = 'source-over';
                ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
                ctx.beginPath();
                ctx.arc(0, 24, 58, Math.PI, 0, false);
                ctx.closePath();
                ctx.fill();
                // Degree ticks
                ctx.strokeStyle = prop.accent ?? '#1e3a8a';
                ctx.lineWidth = 1.6;
                for (let deg = 0; deg <= 180; deg += 15) {
                    const rad = Math.PI + (deg * Math.PI) / 180;
                    const inner = deg % 45 === 0 ? 84 : 93;
                    ctx.beginPath();
                    ctx.moveTo(Math.cos(rad) * inner, 24 + Math.sin(rad) * inner);
                    ctx.lineTo(Math.cos(rad) * 105, 24 + Math.sin(rad) * 105);
                    ctx.stroke();
                }
                break;
            }
            case 'dice': {
                ctx.fillStyle = prop.color;
                ctx.beginPath();
                ctx.roundRect(-28, -28, 56, 56, 11);
                ctx.fill();
                ctx.shadowColor = 'transparent';
                ctx.strokeStyle = 'rgba(15, 23, 42, 0.25)';
                ctx.lineWidth = 2;
                ctx.stroke();
                const face = Number(prop.label ?? '6');
                const pips = {
                    1: [[0, 0]],
                    2: [[-12, -12], [12, 12]],
                    3: [[-13, -13], [0, 0], [13, 13]],
                    4: [[-12, -12], [12, -12], [-12, 12], [12, 12]],
                    5: [[-13, -13], [13, -13], [0, 0], [-13, 13], [13, 13]],
                    6: [[-12, -14], [12, -14], [-12, 0], [12, 0], [-12, 14], [12, 14]],
                };
                ctx.fillStyle = prop.accent ?? '#1e293b';
                for (const [px, py] of pips[face] ?? pips[6]) {
                    ctx.beginPath();
                    ctx.arc(px, py, 4.8, 0, Math.PI * 2);
                    ctx.fill();
                }
                break;
            }
            case 'sharpener': {
                ctx.fillStyle = prop.color;
                ctx.beginPath();
                ctx.roundRect(-34, -22, 68, 44, 6);
                ctx.fill();
                ctx.shadowColor = 'transparent';
                ctx.strokeStyle = '#1e293b';
                ctx.lineWidth = 2;
                ctx.stroke();
                // Diagonal metal blade
                ctx.fillStyle = prop.accent ?? '#e2e8f0';
                ctx.beginPath();
                ctx.roundRect(-14, -14, 34, 14, 2);
                ctx.fill();
                ctx.fillStyle = '#334155';
                ctx.beginPath();
                ctx.arc(4, -7, 3.2, 0, Math.PI * 2);
                ctx.fill();
                break;
            }
            case 'tape': {
                // Masking-tape dispenser body
                ctx.fillStyle = prop.color;
                ctx.beginPath();
                ctx.roundRect(-64, -30, 128, 60, 22);
                ctx.fill();
                ctx.shadowColor = 'transparent';
                // Cream tape roll sticking out
                ctx.fillStyle = prop.accent ?? '#f8e6b4';
                ctx.beginPath();
                ctx.arc(-18, 0, 26, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = prop.color;
                ctx.beginPath();
                ctx.arc(-18, 0, 11, 0, Math.PI * 2);
                ctx.fill();
                // Metal serrated cutter nose
                ctx.fillStyle = '#cbd5e1';
                ctx.fillRect(54, -14, 8, 28);
                break;
            }
            case 'cookie': {
                ctx.fillStyle = prop.color;
                ctx.beginPath();
                ctx.arc(0, 0, 40, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowColor = 'transparent';
                ctx.fillStyle = 'rgba(130, 72, 24, 0.25)';
                ctx.beginPath();
                ctx.arc(4, 5, 34, 0, Math.PI * 2);
                ctx.fill();
                // Chocolate chips
                ctx.fillStyle = prop.accent ?? '#4a2c18';
                for (const [cx, cy, cr] of [
                    [-16, -12, 5.5],
                    [14, -14, 6],
                    [2, 2, 5],
                    [-18, 16, 4.8],
                    [16, 15, 5.5],
                    [-2, -22, 4],
                ]) {
                    ctx.beginPath();
                    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
                    ctx.fill();
                }
                break;
            }
            case 'coin': {
                ctx.fillStyle = '#b45309';
                ctx.beginPath();
                ctx.arc(4, 4, 24, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowColor = 'transparent';
                ctx.fillStyle = prop.color;
                ctx.beginPath();
                ctx.arc(0, 0, 24, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = prop.accent ?? '#fef08a';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(0, 0, 17, 0, Math.PI * 2);
                ctx.stroke();
                ctx.fillStyle = '#78350f';
                ctx.font = '800 18px ui-monospace, Menlo, Consolas, monospace';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('€', 0, 1);
                break;
            }
            case 'arbre': {
                // Un arbre vu d'en haut : un houppier de boules, une lumière
                // en haut à gauche. L'ombre portée est celle de tous les objets.
                ctx.fillStyle = prop.color;
                for (const [x, y, r] of [[0, 0, 70], [-48, -20, 48], [44, -30, 50], [30, 40, 46], [-36, 38, 44]]) {
                    ctx.beginPath();
                    ctx.arc(x, y, r, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.shadowColor = 'transparent';
                ctx.fillStyle = prop.accent ?? '#7cc46c';
                for (const [x, y, r] of [[-22, -26, 26], [18, -40, 18], [-50, -24, 16], [8, 6, 14]]) {
                    ctx.beginPath();
                    ctx.arc(x, y, r, 0, Math.PI * 2);
                    ctx.fill();
                }
                break;
            }
            case 'ballon': {
                ctx.fillStyle = prop.color;
                ctx.beginPath();
                ctx.arc(0, 0, 34, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowColor = 'transparent';
                ctx.fillStyle = prop.accent ?? '#111827';
                // Le pentagone central et ses cinq voisins, coupés par le bord.
                const penta = (cx, cy, r, a0) => {
                    ctx.beginPath();
                    for (let k = 0; k < 5; k++) {
                        const a = a0 + (k * Math.PI * 2) / 5;
                        if (k === 0) ctx.moveTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
                        else ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
                    }
                    ctx.closePath();
                    ctx.fill();
                };
                penta(0, 0, 11, -Math.PI / 2);
                ctx.save();
                ctx.beginPath();
                ctx.arc(0, 0, 34, 0, Math.PI * 2);
                ctx.clip();
                for (let k = 0; k < 5; k++) {
                    const a = -Math.PI / 2 + (k * Math.PI * 2) / 5;
                    penta(Math.cos(a) * 32, Math.sin(a) * 32, 11, a + Math.PI);
                }
                ctx.restore();
                ctx.strokeStyle = 'rgba(17,24,39,0.35)';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(0, 0, 34, 0, Math.PI * 2);
                ctx.stroke();
                break;
            }
            case 'pomme': {
                ctx.fillStyle = prop.color;
                ctx.beginPath();
                ctx.arc(-11, 2, 26, 0, Math.PI * 2);
                ctx.arc(11, 2, 26, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowColor = 'transparent';
                ctx.fillStyle = 'rgba(255,255,255,0.35)';
                ctx.beginPath();
                ctx.ellipse(-16, -8, 8, 5, -0.6, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#5b3a1e';
                ctx.lineWidth = 4;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(0, -18);
                ctx.lineTo(3, -32);
                ctx.stroke();
                ctx.fillStyle = prop.accent ?? '#16a34a';
                ctx.beginPath();
                ctx.ellipse(13, -30, 11, 5, -0.4, 0, Math.PI * 2);
                ctx.fill();
                break;
            }
            case 'livres': {
                // Trois livres empilés, de travers, la tranche des pages en crème.
                const pile = [[prop.color, 0, 0, 0], [prop.accent ?? '#f59e0b', 6, -8, 0.12], ['#16a34a', -4, -16, -0.08]];
                for (const [c, dx, dy, a] of pile) {
                    ctx.save();
                    ctx.translate(dx, dy);
                    ctx.rotate(a);
                    ctx.fillStyle = c;
                    ctx.fillRect(-62, -40, 124, 80);
                    ctx.shadowColor = 'transparent';
                    ctx.fillStyle = '#fef3c7';
                    ctx.fillRect(52, -36, 8, 72);
                    ctx.fillStyle = 'rgba(255,255,255,0.25)';
                    ctx.fillRect(-56, -6, 100, 6);
                    ctx.restore();
                }
                break;
            }
            case 'plant': {
                // Terracotta pot rim
                ctx.fillStyle = prop.color;
                ctx.beginPath();
                ctx.arc(0, 0, 52, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowColor = 'transparent';
                // Soil
                ctx.fillStyle = '#5c3a21';
                ctx.beginPath();
                ctx.arc(0, 0, 42, 0, Math.PI * 2);
                ctx.fill();
                // Succulent rosette leaves
                const leafCount = 9;
                for (let i = 0; i < leafCount; i++) {
                    const a = (i / leafCount) * Math.PI * 2;
                    ctx.save();
                    ctx.rotate(a);
                    ctx.fillStyle = i % 2 === 0 ? prop.accent ?? '#2f855a' : '#48bb78';
                    ctx.beginPath();
                    ctx.ellipse(22, 0, 22, 10, 0, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();
                }
                ctx.fillStyle = '#86efac';
                ctx.beginPath();
                ctx.arc(0, 0, 11, 0, Math.PI * 2);
                ctx.fill();
                break;
            }
        }
        ctx.restore();
    }
    renderFrame(ctx, viewportW, viewportH, track, cars, activeGateId, activeQuestion, skids, particles, callouts, camX, camY, camZoom, shakeX, shakeY, timeSec, demoMode, decorId = 'ensoleille') {
        this.bakeTrack(track, decorId);
        const effTheme = resolveDecorTheme(track.theme, decorId);
        const headlightBeams = DECORS[decorId].headlightBeams;
        ctx.save();
        ctx.fillStyle = effTheme.deskColor;
        ctx.fillRect(0, 0, viewportW, viewportH);
        // World camera transform
        ctx.translate(viewportW / 2 + shakeX, viewportH / 2 + shakeY);
        ctx.scale(camZoom, camZoom);
        ctx.translate(-camX, -camY);
        if (this.bakedCanvas) {
            const halfW = viewportW / (2 * camZoom);
            const halfH = viewportH / (2 * camZoom);
            const sx = Math.max(0, Math.floor(camX - halfW - 12));
            const sy = Math.max(0, Math.floor(camY - halfH - 12));
            const sw = Math.min(this.bakedCanvas.width - sx, Math.ceil(halfW * 2 + 24));
            const sh = Math.min(this.bakedCanvas.height - sy, Math.ceil(halfH * 2 + 24));
            if (sw > 0 && sh > 0) {
                ctx.drawImage(this.bakedCanvas, sx, sy, sw, sh, sx, sy, sw, sh);
            }
        }
        // Skid marks on road
        ctx.lineCap = 'round';
        ctx.lineWidth = 6;
        for (let i = 0; i < skids.items.length; i++) {
            const s = skids.items[i];
            if (!s.active)
                continue;
            ctx.globalAlpha = Math.min(1, s.life / 1.5);
            ctx.strokeStyle = s.color;
            ctx.beginPath();
            ctx.moveTo(s.x1, s.y1);
            ctx.lineTo(s.x2, s.y2);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
        // Draw Math Gates right on the track
        for (const gate of track.gates) {
            const isActive = !demoMode && gate.id === activeGateId && activeQuestion !== null;
            this.drawMathGate(ctx, gate, track.roadHalfWidth, isActive ? activeQuestion : null, timeSec, isActive);
        }
        // Draw cars (player last so always sharp on top during tight overtakes)
        const sorted = [...cars].sort((a, b) => (a.isPlayer ? 1 : b.isPlayer ? -1 : 0));
        for (const car of sorted) {
            this.drawCar(ctx, car, timeSec, headlightBeams);
        }
        // Pooled particles
        for (let i = 0; i < particles.items.length; i++) {
            const p = particles.items[i];
            if (!p.active)
                continue;
            const t = p.life / p.maxLife;
            ctx.globalAlpha = Math.max(0, t * p.alpha);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * (0.45 + 0.55 * t), 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
        // Floating world callouts (+150, TURBO!, etc.)
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (const c of callouts) {
            const alpha = Math.max(0, Math.min(1, c.life / (c.maxLife * 0.45)));
            ctx.globalAlpha = alpha;
            // LA CORRECTION PEUT PORTER UNE FRACTION : elle se dessine en
            // colonnes (texteCanvas.js), jamais à plat.
            dessinerTexteMaths(ctx, c.text, c.x, c.y, {
                taille: 32, remplissage: c.color, contour: 'rgba(20, 14, 10, 0.9)', epaisseur: 6
            });
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            if (c.subtext) {
                ctx.font = '700 18px ui-monospace, Menlo, Consolas, monospace';
                ctx.lineWidth = 4;
                ctx.strokeText(c.subtext, c.x, c.y + 28);
                ctx.fillStyle = '#fff9ee';
                ctx.fillText(c.subtext, c.x, c.y + 28);
            }
        }
        ctx.globalAlpha = 1;
        ctx.restore();
    }
    drawMathGate(ctx, gate, roadHalfWidth, question, timeSec, isActive) {
        const totalW = roadHalfWidth * 2;
        const laneW = totalW / 3;
        const gateDepth = 76;
        ctx.save();
        ctx.translate(gate.x, gate.y);
        // Align local X with travel direction (tx, ty) and local Y from LEFT (-rw) to RIGHT (+rw)
        ctx.rotate(gate.angle);
        if (!isActive || !question) {
            // Quiet inactive checkpoint arch marker
            ctx.fillStyle = 'rgba(255, 250, 235, 0.22)';
            ctx.fillRect(-10, -roadHalfWidth, 20, totalW);
            ctx.fillStyle = 'rgba(234, 179, 8, 0.7)';
            ctx.beginPath();
            ctx.arc(0, -roadHalfWidth - 10, 10, 0, Math.PI * 2);
            ctx.arc(0, roadHalfWidth + 10, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            return;
        }
        const pulse = 0.85 + Math.sin(timeSec * 6) * 0.15;
        // Approaching warning stripe band behind the gate
        ctx.fillStyle = 'rgba(250, 204, 21, 0.16)';
        ctx.fillRect(-gateDepth * 1.45, -roadHalfWidth, gateDepth * 1.9, totalW);
        // Three giant high-contrast answer tiles across the 3 lanes
        for (let i = 0; i < 3; i++) {
            const yStart = -roadHalfWidth + i * laneW + 6;
            const tileH = laneW - 12;
            // Painted chalkboard/index-card tile embedded in the road
            ctx.fillStyle = '#fff9ec';
            ctx.strokeStyle = i === 1 ? '#f59e0b' : '#2563eb';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.roundRect(-gateDepth / 2, yStart, gateDepth, tileH, 10);
            ctx.fill();
            ctx.stroke();
            // Subtle glowing inner frame for approaching readability
            ctx.strokeStyle = `rgba(245, 158, 11, ${0.4 * pulse})`;
            ctx.lineWidth = 3;
            ctx.strokeRect(-gateDepth / 2 + 5, yStart + 5, gateDepth - 10, tileH - 10);
            // Rotate text so it reads upright along the track approach direction!
            ctx.save();
            ctx.translate(0, yStart + tileH / 2);
            // Make text always face the player cleanly (flip 180 if gate heads leftward on screen)
            const headingCos = Math.cos(gate.angle);
            if (gate.droit) {
                // EN VILLE, LE TEXTE RESTE DROIT À L'ÉCRAN : on arrive par
                // tous les côtés, et la caméra ne tourne pas. Mesuré : sur
                // une rue horizontale, « 18 » se lisait « 8L ».
                ctx.rotate(-gate.angle);
            }
            else {
                if (headingCos < 0) {
                    ctx.rotate(Math.PI);
                }
                // Keep numbers perpendicular/easy to scan while approaching from left or right
                ctx.rotate(headingCos < 0 ? -Math.PI / 2 : Math.PI / 2);
            }
            // UNE RÉPONSE PAR VOIE, FRACTIONS EN COLONNES. La voie est plus
            // large que haute une fois tournée : on borne la largeur à la
            // voie, la hauteur à la profondeur du panneau.
            dessinerTexteMaths(ctx, question.choices[i], 0, 1, {
                taille: 34,
                largeurMax: gate.droit ? Math.min(tileH, gateDepth) - 14 : tileH - 16,
                hauteurMax: gate.droit ? Math.min(tileH, gateDepth) - 10 : gateDepth - 10,
                remplissage: '#1f2937'
            });
            ctx.restore();
        }
        // Small physical side pylons framing the gate
        ctx.fillStyle = '#f59e0b';
        ctx.strokeStyle = '#1c1917';
        ctx.lineWidth = 3;
        for (const py of [-roadHalfWidth - 14, roadHalfWidth + 14]) {
            ctx.beginPath();
            ctx.arc(0, py, 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
        // Subtle divider nubs between lanes
        ctx.fillStyle = '#e5e7eb';
        for (const dy of [-roadHalfWidth + laneW, -roadHalfWidth + laneW * 2]) {
            ctx.beginPath();
            ctx.arc(0, dy, 6, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
    drawCar(ctx, car, timeSec, headlightBeams = false) {
        ctx.save();
        ctx.translate(car.x, car.y);
        ctx.rotate(car.angle);
        // Warm headlight cones on Night & Blueprint decors
        if (headlightBeams) {
            ctx.fillStyle = 'rgba(254, 243, 199, 0.22)';
            ctx.beginPath();
            ctx.moveTo(22, -8);
            ctx.lineTo(118, -38);
            ctx.lineTo(118, 38);
            ctx.lineTo(22, 8);
            ctx.closePath();
            ctx.fill();
        }
        // Boost flame behind exhaust!
        if (car.boostTimer > 0) {
            const flicker = 16 + Math.sin(timeSec * 52) * 8;
            ctx.fillStyle = '#f97316';
            ctx.beginPath();
            ctx.moveTo(-24, -7);
            ctx.lineTo(-24 - flicker - 10, 0);
            ctx.lineTo(-24, 7);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.moveTo(-24, -4);
            ctx.lineTo(-24 - flicker, 0);
            ctx.lineTo(-24, 4);
            ctx.closePath();
            ctx.fill();
        }
        // Contact shadow
        ctx.fillStyle = 'rgba(15, 10, 6, 0.36)';
        ctx.beginPath();
        ctx.roundRect(-24 + 4, -14 + 5, 50, 29, 9);
        ctx.fill();
        // Wheels (front pair steer!)
        const wheelW = car.bodyStyle === 'formula' ? 12 : 10;
        const wheelH = car.bodyStyle === 'buggy' || car.bodyStyle === 'formula' ? 7 : 5.5;
        const rearOffsetY = car.bodyStyle === 'formula' || car.bodyStyle === 'buggy' ? 16 : 13;
        ctx.fillStyle = '#111827';
        // Rear wheels
        ctx.fillRect(-19, -rearOffsetY - wheelH / 2, wheelW, wheelH);
        ctx.fillRect(-19, rearOffsetY - wheelH / 2, wheelW, wheelH);
        // Front steerable wheels
        for (const wy of [-rearOffsetY, rearOffsetY]) {
            ctx.save();
            ctx.translate(14, wy);
            ctx.rotate(car.steerAngle);
            ctx.fillRect(-wheelW / 2, -wheelH / 2, wheelW, wheelH);
            ctx.restore();
        }
        const bodyColor = car.hitFlash > 0 ? '#ffffff' : car.color;
        if (car.bodyStyle === 'formula') {
            // Rear wing
            ctx.fillStyle = car.accentColor;
            ctx.fillRect(-26, -15, 8, 30);
            // Tapered F1 nose body
            ctx.fillStyle = bodyColor;
            ctx.strokeStyle = '#111827';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-22, -11);
            ctx.lineTo(4, -10);
            ctx.lineTo(27, -4);
            ctx.lineTo(27, 4);
            ctx.lineTo(4, 10);
            ctx.lineTo(-22, 11);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            // Front wing
            ctx.fillStyle = car.accentColor;
            ctx.fillRect(21, -15, 7, 30);
            // Cockpit helmet
            ctx.fillStyle = '#1e293b';
            ctx.beginPath();
            ctx.ellipse(-2, 0, 8, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.arc(-4, 0, 4, 0, Math.PI * 2);
            ctx.fill();
        }
        else if (car.bodyStyle === 'buggy') {
            // Wide buggy chassis + open rollcage
            ctx.fillStyle = bodyColor;
            ctx.strokeStyle = '#142318';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(-21, -11, 42, 22, 7);
            ctx.fill();
            ctx.stroke();
            // Rollcage bars
            ctx.strokeStyle = car.stripeColor;
            ctx.lineWidth = 3;
            ctx.strokeRect(-12, -8, 22, 16);
            // Rear spoiler
            ctx.fillStyle = car.accentColor;
            ctx.fillRect(-24, -13, 6, 26);
            // Windshield
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(4, -7, 7, 14);
        }
        else if (car.bodyStyle === 'pickup') {
            // Rugged pickup truck with cargo bed
            ctx.fillStyle = bodyColor;
            ctx.strokeStyle = '#1f2937';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(-24, -14, 48, 28, 6);
            ctx.fill();
            ctx.stroke();
            // Dark cargo bed at back
            ctx.fillStyle = car.accentColor;
            ctx.fillRect(-20, -10, 19, 20);
            // Cab stripe
            ctx.fillStyle = car.stripeColor;
            ctx.fillRect(2, -3, 21, 6);
            // Cab windshield
            ctx.fillStyle = '#1e293b';
            ctx.beginPath();
            ctx.roundRect(7, -10, 8, 20, 3);
            ctx.fill();
        }
        else if (car.bodyStyle === 'beetle') {
            // Rounded nimble beetle
            ctx.fillStyle = bodyColor;
            ctx.strokeStyle = '#111827';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(0, 0, 23, 14, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            // Racing stripe
            ctx.fillStyle = car.stripeColor;
            ctx.fillRect(-19, -3, 38, 6);
            // Curved windshield
            ctx.fillStyle = '#1e293b';
            ctx.beginPath();
            ctx.ellipse(5, 0, 8, 9, 0, 0, Math.PI * 2);
            ctx.fill();
            // Dome roof
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.ellipse(-3, 0, 9, 8.5, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        else if (car.bodyStyle === 'muscle') {
            // Long squared-off muscle car with dual stripes
            ctx.fillStyle = bodyColor;
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(-26, -13.5, 52, 27, 5);
            ctx.fill();
            ctx.stroke();
            // Dual racing stripes
            ctx.fillStyle = car.stripeColor;
            ctx.fillRect(-24, -5.5, 48, 3.5);
            ctx.fillRect(-24, 2, 48, 3.5);
            // Hood blower scoop
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(10, -4, 8, 8);
            // Windshield
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(-2, -10, 9, 20);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(-19, -9.5, 5, 19);
        }
        else {
            // Le coupé classique
            ctx.fillStyle = bodyColor;
            ctx.strokeStyle = '#1c1917';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(-24, -13, 48, 26, 8);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = car.stripeColor;
            ctx.fillRect(-22, -3.5, 44, 7);
            // Roof & windows
            ctx.fillStyle = '#1e293b';
            ctx.beginPath();
            ctx.roundRect(-12, -10, 22, 20, 5);
            ctx.fill();
            ctx.fillStyle = bodyColor;
            ctx.beginPath();
            ctx.roundRect(-8, -8, 12, 16, 3);
            ctx.fill();
        }
        // Headlights on every model
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath();
        ctx.arc(21, -8, 2.2, 0, Math.PI * 2);
        ctx.arc(21, 8, 2.2, 0, Math.PI * 2);
        ctx.fill();
        // Subtle player arrow crown for effortless tracking
        if (car.isPlayer) {
            ctx.strokeStyle = '#fff9ee';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, 29, 0, Math.PI * 2);
            ctx.globalAlpha = 0.25;
            ctx.stroke();
            ctx.globalAlpha = 1;
        }
        ctx.restore();
    }
    /**
     * LES CAMARADES EN FANTÔMES (course de la classe) : à demi transparents,
     * on les traverse ; leur prénom au-dessus, toujours droit à l'écran.
     */
    dessinerFantomes(ctx, viewportW, viewportH, fantomes, camX, camY, camZoom, timeSec) {
        ctx.save();
        ctx.translate(viewportW / 2, viewportH / 2);
        ctx.scale(camZoom, camZoom);
        ctx.translate(-camX, -camY);
        ctx.globalAlpha = 0.5;
        for (const f of fantomes)
            this.drawCar(ctx, f, timeSec);
        ctx.globalAlpha = 1;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.font = '800 22px Outfit, system-ui, sans-serif';
        ctx.lineJoin = 'round';
        for (const f of fantomes) {
            if (!f.prenom)
                continue;
            ctx.lineWidth = 6;
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
            ctx.strokeText(f.prenom, f.x, f.y - 34);
            ctx.fillStyle = '#f8fafc';
            ctx.fillText(f.prenom, f.x, f.y - 34);
        }
        ctx.restore();
    }
    renderMinimap(ctx, w, h, track, cars, activeGateId) {
        ctx.clearRect(0, 0, w, h);
        const pad = 14;
        const scaleX = (w - pad * 2) / track.worldWidth;
        const scaleY = (h - pad * 2) / track.worldHeight;
        const scale = Math.min(scaleX, scaleY);
        const ox = (w - track.worldWidth * scale) / 2;
        const oy = (h - track.worldHeight * scale) / 2;
        const tx = (x) => ox + x * scale;
        const ty = (y) => oy + y * scale;
        if (track.libre && track.streetMap) {
            // EN VILLE, LA MINI-CARTE EST LE PLAN DES RUES.
            ctx.strokeStyle = 'rgba(255, 249, 235, 0.55)';
            ctx.lineWidth = 5;
            ctx.lineCap = 'round';
            for (const road of track.streetMap.roads) {
                ctx.beginPath();
                road.points.forEach((p, i) => (i === 0 ? ctx.moveTo(tx(p.x), ty(p.y)) : ctx.lineTo(tx(p.x), ty(p.y))));
                ctx.stroke();
            }
        }
        // Road outline (en ville, pas de boucle : la liste est vide)
        ctx.beginPath();
        (track.libre ? [] : track.points).forEach((p, idx) => {
            if (idx === 0)
                ctx.moveTo(tx(p.x), ty(p.y));
            else
                ctx.lineTo(tx(p.x), ty(p.y));
        });
        ctx.closePath();
        ctx.strokeStyle = 'rgba(255, 249, 235, 0.32)';
        ctx.lineWidth = 10;
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.strokeStyle = 'rgba(40, 44, 52, 0.92)';
        ctx.lineWidth = 7;
        ctx.stroke();
        // Active math gate marker
        const gate = track.gates.find((g) => g.id === activeGateId);
        if (gate) {
            ctx.fillStyle = '#facc15';
            ctx.strokeStyle = '#1c1917';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(tx(gate.x), ty(gate.y), 5.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
        // Cars
        for (const c of cars) {
            if (c.isPlayer)
                continue;
            ctx.fillStyle = c.color;
            ctx.beginPath();
            ctx.arc(tx(c.x), ty(c.y), 3.6, 0, Math.PI * 2);
            ctx.fill();
        }
        const player = cars.find((c) => c.isPlayer);
        if (player) {
            ctx.fillStyle = '#fff9ee';
            ctx.beginPath();
            ctx.arc(tx(player.x), ty(player.y), 6.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = player.color;
            ctx.beginPath();
            ctx.arc(tx(player.x), ty(player.y), 4.4, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}
