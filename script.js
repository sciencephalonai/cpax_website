/* ==========================================================================
   CPAx — Coming Soon
   Neural particle background + notify form
   ========================================================================== */

(() => {
    'use strict';

    /* ---------- Neural particle background ---------- */
    const canvas = document.getElementById('neural-bg');
    if (canvas && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const ctx = canvas.getContext('2d');
        let width = 0;
        let height = 0;
        let dpr = Math.min(window.devicePixelRatio || 1, 2);
        let particles = [];
        const mouse = { x: null, y: null };

        const COLOR_PRIMARY = 'rgba(0, 118, 163, ';   // sci-blue
        const COLOR_ACCENT  = 'rgba(0, 194, 232, ';   // sci-cyan
        const MAX_DIST = 140;

        function resize() {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            canvas.style.width = width + 'px';
            canvas.style.height = height + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const area = width * height;
            const count = Math.min(90, Math.max(32, Math.round(area / 22000)));
            spawn(count);
        }

        function spawn(count) {
            particles = new Array(count).fill(0).map(() => ({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.25,
                vy: (Math.random() - 0.5) * 0.25,
                r: Math.random() * 1.6 + 0.6,
                accent: Math.random() < 0.22,
            }));
        }

        function step() {
            ctx.clearRect(0, 0, width, height);

            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                p.x += p.vx;
                p.y += p.vy;

                if (p.x < -20) p.x = width + 20;
                if (p.x > width + 20) p.x = -20;
                if (p.y < -20) p.y = height + 20;
                if (p.y > height + 20) p.y = -20;

                // Draw node
                const color = p.accent ? COLOR_ACCENT : COLOR_PRIMARY;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = color + '0.55)';
                ctx.fill();
            }

            // Connect nearby particles with synapses
            for (let i = 0; i < particles.length; i++) {
                const a = particles[i];
                for (let j = i + 1; j < particles.length; j++) {
                    const b = particles[j];
                    const dx = a.x - b.x;
                    const dy = a.y - b.y;
                    const d2 = dx * dx + dy * dy;
                    if (d2 < MAX_DIST * MAX_DIST) {
                        const d = Math.sqrt(d2);
                        const alpha = (1 - d / MAX_DIST) * 0.28;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.strokeStyle = (a.accent || b.accent ? COLOR_ACCENT : COLOR_PRIMARY) + alpha + ')';
                        ctx.lineWidth = 0.6;
                        ctx.stroke();
                    }
                }

                // Cursor interaction — gentle attraction glow
                if (mouse.x !== null) {
                    const dx = a.x - mouse.x;
                    const dy = a.y - mouse.y;
                    const d2 = dx * dx + dy * dy;
                    const R = 180;
                    if (d2 < R * R) {
                        const d = Math.sqrt(d2);
                        const alpha = (1 - d / R) * 0.35;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(mouse.x, mouse.y);
                        ctx.strokeStyle = COLOR_ACCENT + alpha + ')';
                        ctx.lineWidth = 0.8;
                        ctx.stroke();
                    }
                }
            }

            requestAnimationFrame(step);
        }

        window.addEventListener('resize', resize, { passive: true });
        window.addEventListener('pointermove', (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        }, { passive: true });
        window.addEventListener('pointerleave', () => {
            mouse.x = null;
            mouse.y = null;
        }, { passive: true });

        resize();
        step();
    }

    /* ---------- Hero form submits natively (action="notify.html" method="GET") — no JS intercept. Browser validates the email via the `required` + `type="email"` attributes. ---------- */

    /* ---------- Subtle parallax on logo ---------- */
    const logoWrap = document.querySelector('.logo-wrap');
    if (logoWrap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        let rafId = null;
        let targetX = 0, targetY = 0, currentX = 0, currentY = 0;

        window.addEventListener('pointermove', (e) => {
            const cx = window.innerWidth / 2;
            const cy = window.innerHeight / 2;
            targetX = ((e.clientX - cx) / cx) * 6;
            targetY = ((e.clientY - cy) / cy) * 4;
            if (!rafId) rafId = requestAnimationFrame(tick);
        }, { passive: true });

        function tick() {
            currentX += (targetX - currentX) * 0.08;
            currentY += (targetY - currentY) * 0.08;
            logoWrap.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
            if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
                rafId = requestAnimationFrame(tick);
            } else {
                rafId = null;
            }
        }
    }
})();
