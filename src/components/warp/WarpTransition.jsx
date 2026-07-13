import { useEffect, useRef } from 'react';
import { WARP_TIMING } from './warpConfig';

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
 *   5. Destino       al fondo, un punto cálido lejano se revela
 *   6. Llegada       la velocidad cae, las líneas vuelven a ser polvo flotando
 *
 * Motor: canvas 2D, explosión radial exponencial desde el origen del libro
 * hacia el punto de destino. Miles de trazos, motion-blur por trail-fill.
 *
 * Props
 *   origin   {x, y}   posición en pantalla del libro pulsado (el nacimiento del viaje)
 *   tint     string   color frío del corredor cósmico (por categoría)
 *   warm     string   luz cálida del destino
 *   onReveal ()       ~80% del viaje: el destino ya debe montarse debajo
 *   onComplete ()     fin: el warp se retira, el proyecto ya está ahí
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
    const COUNT = reduced ? 0 : Math.round(Math.min(1100, (W * H) / 1700));
    const stars = new Array(COUNT).fill(0).map(() => spawn(true));

    function spawn(initial) {
      const a = Math.random() * Math.PI * 2;
      return {
        a,
        rad: initial ? Math.random() * 26 : Math.random() * 6,
        speed: 0.55 + Math.random() * 0.9, // factor por estrella → profundidad
        prev: 0,
        hueWarm: Math.random(), // mezcla puntual hacia la luz cálida
      };
    }

    // Curva de velocidad: inercia pesada. Sube, cruza en su punto máximo, frena.
    // Nada de cortes ni arranques bruscos — la cámara tiene masa.
    function velocity(p) {
      if (p < 0.34) return easeInCubic(p / 0.34) * 1.0; // acelera
      if (p < 0.72) return 1.0; // crucero a velocidad luz
      return 1 - easeInCubic((p - 0.72) / 0.28); // frena → aterriza
    }

    const start = performance.now();
    let raf = 0;

    const tick = (now) => {
      const elapsed = now - start;
      const p = Math.min(1, elapsed / WARP_TIMING.total);
      const v = velocity(p);

      // Punto de fuga: nace en el libro, la cámara se alinea al destino (centro).
      const align = easeOutCubic(Math.min(1, p / 0.42));
      const vx = org.x + (cx - org.x) * align;
      const vy = org.y + (cy - org.y) * align;

      // Trail-fill: motion-blur barato. Trazos largos en pleno warp, limpio al final.
      const trail = 0.16 + (1 - v) * 0.22 + p * 0.1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = `rgba(3, 5, 10, ${trail.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);

      // Túnel: giro creciente → anomalía gravitacional (nunca un portal sci-fi).
      const swirl = (p < 0.45 ? 0 : (p - 0.45) * 0.9) * v;

      ctx.globalCompositeOperation = 'lighter';
      const respawn = p < 0.82; // en la fase de llegada, el campo se calma
      const streakFade = 1 - easeInCubic(Math.max(0, (p - 0.86) / 0.14));

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.a += swirl * 0.02;
        s.prev = s.rad;
        // Crecimiento exponencial = aceleración hacia el borde = líneas de luz.
        const step = (s.rad * 0.09 + 1.4) * s.speed * (0.15 + v * 2.6);
        s.rad += step;

        const dx = Math.cos(s.a);
        const dy = Math.sin(s.a);
        const x1 = vx + dx * s.prev;
        const y1 = vy + dy * s.prev;
        const x2 = vx + dx * s.rad;
        const y2 = vy + dy * s.rad;

        const edge = Math.min(1, s.rad / (diag * 0.62));
        const near = 1 - Math.min(1, s.rad / (diag * 0.5)); // cerca del núcleo → cálido
        const warmMix = Math.max(near, s.hueWarm > 0.85 ? 0.6 : 0);
        const r = Math.round(tr + (wr - tr) * warmMix);
        const g = Math.round(tg + (wg - tg) * warmMix);
        const b = Math.round(tb + (wb - tb) * warmMix);
        const alpha = (0.12 + edge * 0.55 + v * 0.3) * streakFade;

        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = (0.5 + edge * (1.4 + v * 1.6)) * dpr * 0.5;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        if (s.rad > diag * 0.72) {
          if (respawn) stars[i] = spawn(false);
          else s.rad = s.prev; // congela en el borde durante la llegada
        }
      }

      // Destino: un punto cálido lejano que se construye, no aparece de golpe.
      if (p > 0.5) {
        const dT = easeInCubic((p - 0.5) / 0.5);
        const rad = dT * diag * 0.55;
        const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(1, rad));
        grd.addColorStop(0, `rgba(${wr}, ${wg}, ${wb}, ${(0.9 * dT).toFixed(3)})`);
        grd.addColorStop(0.35, `rgba(${wr}, ${wg}, ${wb}, ${(0.4 * dT).toFixed(3)})`);
        grd.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, W, H);
      }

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
      // Sin movimiento: llegada inmediata pero suave. Se respeta la accesibilidad.
      onReveal?.();
      const t = window.setTimeout(() => onComplete?.(), 420);
      return () => window.clearTimeout(t);
    }

    raf = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="warp-layer" aria-hidden>
      <canvas ref={canvasRef} className="warp-canvas" />
    </div>
  );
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
