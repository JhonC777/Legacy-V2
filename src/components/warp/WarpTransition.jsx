import { useEffect, useRef } from 'react';
import { WARP_TIMING } from './warpConfig';
import { playWarp } from './warpAudio';

/**
 * Warp to Memory — el viaje.
 *
 * No es una cinemática que tape una carga: es una transición continua.
 * El usuario no abre un archivo, viaja hasta él. Seis actos, sin cortes:
 *
 *   1. Despertar     el libro emite luz desde su interior
 *   2. Compresión    el espacio se curva, la cámara empuja
 *   3. Warp          las estrellas dejan de ser puntos → líneas a velocidad luz
 *   4. Túnel         las partículas forman una anomalía gravitacional
 *   5. Destino       al fondo, un anillo de luz curvada se revela (Gargantúa)
 *   6. Llegada       la velocidad cae, las líneas vuelven a ser polvo flotando
 *
 * Motor: canvas 2D. Explosión radial exponencial desde el origen del libro
 * hacia el destino, lente gravitacional, rumble con masa, grade frío y
 * audio sintetizado. Miles de trazos, motion-blur por trail-fill.
 */
export default function WarpTransition({ origin, tint, warm, onReveal, onComplete }) {
  const canvasRef = useRef(null);
  const revealedRef = useRef(false);
  const doneRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { alpha: true });
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Audio — se dispara con el gesto del click, silencio en el pico, impacto al llegar.
    const audio = playWarp({ totalMs: WARP_TIMING.total });

    let W = 0;
    let H = 0;
    let dpr = 1;
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const cx = W / 2;
    const cy = H / 2;
    const org = { x: origin?.x ?? cx, y: origin?.y ?? cy };
    const diag = Math.hypot(W, H);
    const [wr, wg, wb] = hexToRgb(warm);
    const [tr, tg, tb] = hexToRgb(tint);

    // Campo estelar — cada estrella nace cerca del origen y huye hacia el borde.
    const COUNT = reduced ? 0 : Math.round(Math.min(1300, (W * H) / 1500));
    const stars = new Array(COUNT).fill(0).map(() => spawn(true));

    function spawn(initial) {
      return {
        a: Math.random() * Math.PI * 2,
        rad: initial ? Math.random() * 26 : Math.random() * 5,
        speed: 0.5 + Math.random() * 1.0, // profundidad por estrella
        prev: 0,
        hueWarm: Math.random(),
      };
    }

    // Curva de velocidad: inercia pesada. Sube, cruza en su pico, frena. Sin cortes.
    function velocity(p) {
      if (p < 0.34) return easeInCubic(p / 0.34);
      if (p < 0.72) return 1.0;
      return 1 - easeInCubic((p - 0.72) / 0.28);
    }

    const start = performance.now();
    let raf = 0;

    const tick = (now) => {
      const elapsed = now - start;
      const p = Math.min(1, elapsed / WARP_TIMING.total);
      const v = velocity(p);

      // Punto de fuga: nace en el libro, la cámara se alinea al destino (centro).
      const align = easeOutCubic(Math.min(1, p / 0.42));
      let vx = org.x + (cx - org.x) * align;
      let vy = org.y + (cy - org.y) * align;

      // Rumble gravitacional: la cámara tiembla con masa en el pico, se asienta al llegar.
      const rumble = (p > 0.28 ? Math.min(1, (p - 0.28) / 0.2) : 0) * v * 7;
      vx += (Math.random() - 0.5) * rumble;
      vy += (Math.random() - 0.5) * rumble;

      // Trail-fill: motion-blur. Trazos largos en pleno warp, se limpia al final.
      const trail = 0.15 + (1 - v) * 0.2 + p * 0.12;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = `rgba(3, 5, 10, ${trail.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);

      // Túnel: giro creciente → anomalía gravitacional (nunca un portal sci-fi).
      const swirl = (p < 0.42 ? 0 : (p - 0.42) * 1.15) * v;

      ctx.globalCompositeOperation = 'lighter';
      const respawn = p < 0.82;
      const streakFade = 1 - easeInCubic(Math.max(0, (p - 0.86) / 0.14));

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.a += swirl * 0.022;
        s.prev = s.rad;
        // Crecimiento exponencial = aceleración hacia el borde = líneas de luz.
        const step = (s.rad * 0.095 + 1.5) * s.speed * (0.15 + v * 2.7);
        s.rad += step;

        const dx = Math.cos(s.a);
        const dy = Math.sin(s.a);
        const x1 = vx + dx * s.prev;
        const y1 = vy + dy * s.prev;
        const x2 = vx + dx * s.rad;
        const y2 = vy + dy * s.rad;

        const edge = Math.min(1, s.rad / (diag * 0.62));
        const near = 1 - Math.min(1, s.rad / (diag * 0.5));
        const warmMix = Math.max(near, s.hueWarm > 0.86 ? 0.55 : 0);
        const r = Math.round(tr + (wr - tr) * warmMix);
        const gg = Math.round(tg + (wg - tg) * warmMix);
        const b = Math.round(tb + (wb - tb) * warmMix);
        const alpha = (0.1 + edge * 0.58 + v * 0.32) * streakFade;

        ctx.strokeStyle = `rgba(${r}, ${gg}, ${b}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = (0.5 + edge * (1.5 + v * 1.7)) * dpr * 0.5;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        if (s.rad > diag * 0.72) {
          if (respawn) stars[i] = spawn(false);
          else s.rad = s.prev;
        }
      }

      // Destino: un punto cálido lejano que se construye, no aparece de golpe.
      if (p > 0.5) {
        const dT = easeInCubic((p - 0.5) / 0.5);
        const rad = dT * diag * 0.55;
        const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(1, rad));
        grd.addColorStop(0, `rgba(${wr}, ${wg}, ${wb}, ${(0.92 * dT).toFixed(3)})`);
        grd.addColorStop(0.32, `rgba(${wr}, ${wg}, ${wb}, ${(0.4 * dT).toFixed(3)})`);
        grd.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, W, H);
      }

      // Lente gravitacional (Gargantúa): un anillo de luz curvada en el destino.
      if (p > 0.58) {
        const rT = easeOutCubic((p - 0.58) / 0.42);
        const ringR = rT * diag * 0.2 + 6;
        const spin = elapsed * 0.0012;
        drawLensRing(ctx, cx, cy, ringR, spin, wr, wg, wb, 0.5 * rT, dpr);
        drawLensRing(ctx, cx, cy, ringR * 1.35, -spin * 0.7, wr, wg, wb, 0.22 * rT, dpr);
      }

      // Grade frío: viñeta cinematográfica que desatura los bordes hacia el negro.
      const vig = ctx.createRadialGradient(cx, cy, diag * 0.12, cx, cy, diag * 0.62);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, `rgba(2, 6, 16, ${(0.35 + v * 0.25).toFixed(3)})`);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      // ~80%: el destino ya debe estar montado debajo del warp (sin carga visible).
      if (!revealedRef.current && p >= WARP_TIMING.reveal) {
        revealedRef.current = true;
        onReveal?.();
      }

      if (p < 1) {
        raf = window.requestAnimationFrame(tick);
      } else if (!doneRef.current) {
        doneRef.current = true;
        onComplete?.();
      }
    };

    if (reduced) {
      onReveal?.();
      const t = window.setTimeout(() => onComplete?.(), 420);
      return () => {
        window.clearTimeout(t);
        audio.stop();
      };
    }

    raf = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      audio.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="warp-layer" aria-hidden>
      <canvas ref={canvasRef} className="warp-canvas" />
    </div>
  );
}

/** Anillo de luz curvada, con un arco brillante que gira: el fotón alrededor del pozo. */
function drawLensRing(ctx, cx, cy, r, spin, wr, wg, wb, alpha, dpr) {
  ctx.globalCompositeOperation = 'lighter';
  // Disco inclinado — elipse achatada, como un horizonte de sucesos visto de canto.
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, 0.42);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(${wr}, ${wg}, ${wb}, ${(alpha * 0.5).toFixed(3)})`;
  ctx.lineWidth = 2.5 * dpr;
  ctx.stroke();
  // Arco de fotón: el punto más brillante, girando.
  ctx.beginPath();
  ctx.arc(0, 0, r, spin, spin + 1.1);
  ctx.strokeStyle = `rgba(255, 250, 240, ${alpha.toFixed(3)})`;
  ctx.lineWidth = 3.5 * dpr;
  ctx.stroke();
  ctx.restore();
}

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(
    h.length === 3
      ? h
          .split('')
          .map((c) => c + c)
          .join('')
      : h,
    16,
  );
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const easeInCubic = (t) => t * t * t;
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
