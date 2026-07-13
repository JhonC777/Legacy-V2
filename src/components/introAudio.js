/**
 * Intro — el swell de apertura.
 *
 * El sonido que crece desde el negro y golpea cuando el título/cristal se
 * revelan. Estética Zimmer: un sub que despierta, un riser de aire que sube
 * hasta la tensión, un impacto grave con cola, y un pad que queda sosteniendo
 * la escena (el "aliento" del home) hasta que se viaja.
 *
 * Todo WebAudio, cero archivos. Se dispara con el primer gesto del usuario
 * (autoplay). Respeta prefers-reduced-motion. `stop()` hace fade y limpia.
 */
export function playIntroSwell({ onImpact } = {}) {
  const noop = { stop() {} };
  if (typeof window === 'undefined') return noop;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return noop;

  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return noop;

  let ctx;
  try {
    ctx = new AC();
  } catch (e) {
    return noop;
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});

  const now = ctx.currentTime;
  const nodes = [];
  const keep = (n) => {
    nodes.push(n);
    return n;
  };

  // Bus maestro con limitador — grande pero nunca estridente.
  const master = keep(ctx.createGain());
  master.gain.value = 0.9;
  const soft = keep(ctx.createDynamicsCompressor());
  soft.threshold.value = -16;
  soft.knee.value = 22;
  soft.ratio.value = 4;
  master.connect(soft).connect(ctx.destination);

  const RISE = 3.0; // el swell tarda 3s en llegar a la tensión
  const impactAt = now + RISE;

  // 1 — Sub que despierta: sube de tono conforme crece la tensión.
  const sub = keep(ctx.createOscillator());
  sub.type = 'sine';
  sub.frequency.setValueAtTime(32, now);
  sub.frequency.exponentialRampToValueAtTime(55, impactAt);
  const subGain = keep(ctx.createGain());
  subGain.gain.setValueAtTime(0.0001, now);
  subGain.gain.exponentialRampToValueAtTime(0.6, impactAt);
  sub.connect(subGain).connect(master);
  sub.start(now);

  // 2 — Riser de aire: ruido bandpass que barre hacia arriba (la tensión).
  const secs = RISE + 4;
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * secs), ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.7;
  const riser = keep(ctx.createBufferSource());
  riser.buffer = buf;
  const riserFilt = keep(ctx.createBiquadFilter());
  riserFilt.type = 'bandpass';
  riserFilt.Q.value = 1.1;
  riserFilt.frequency.setValueAtTime(180, now);
  riserFilt.frequency.exponentialRampToValueAtTime(4200, impactAt);
  const riserGain = keep(ctx.createGain());
  riserGain.gain.setValueAtTime(0.0001, now);
  riserGain.gain.exponentialRampToValueAtTime(0.16, impactAt - 0.05);
  riserGain.gain.exponentialRampToValueAtTime(0.001, impactAt + 0.6);
  riser.connect(riserFilt).connect(riserGain).connect(master);
  riser.start(now);

  // 3 — Impacto: un boom grave con cola + un destello de aire agudo.
  const boom = keep(ctx.createOscillator());
  boom.type = 'sine';
  boom.frequency.setValueAtTime(90, impactAt);
  boom.frequency.exponentialRampToValueAtTime(38, impactAt + 0.5);
  const boomGain = keep(ctx.createGain());
  boomGain.gain.setValueAtTime(0.0001, impactAt);
  boomGain.gain.exponentialRampToValueAtTime(0.8, impactAt + 0.02);
  boomGain.gain.exponentialRampToValueAtTime(0.0001, impactAt + 1.4);
  boom.connect(boomGain).connect(master);
  boom.start(impactAt);
  boom.stop(impactAt + 1.6);

  const flash = keep(ctx.createBufferSource());
  flash.buffer = buf;
  const flashFilt = keep(ctx.createBiquadFilter());
  flashFilt.type = 'highpass';
  flashFilt.frequency.value = 2600;
  const flashGain = keep(ctx.createGain());
  flashGain.gain.setValueAtTime(0.0001, impactAt);
  flashGain.gain.exponentialRampToValueAtTime(0.12, impactAt + 0.02);
  flashGain.gain.exponentialRampToValueAtTime(0.0001, impactAt + 0.5);
  flash.connect(flashFilt).connect(flashGain).connect(master);
  flash.start(impactAt);

  // 4 — Pad sostenido: aparece con el impacto y queda respirando (el home vivo).
  const padVoices = [110, 164.81, 220]; // A2 · E3 · A3 — quinta abierta cálida
  padVoices.forEach((f, idx) => {
    const osc = keep(ctx.createOscillator());
    osc.type = idx === 0 ? 'sine' : 'triangle';
    osc.frequency.value = f;
    const filt = keep(ctx.createBiquadFilter());
    filt.type = 'lowpass';
    filt.frequency.value = 700;
    const g = keep(ctx.createGain());
    g.gain.setValueAtTime(0.0001, impactAt);
    g.gain.exponentialRampToValueAtTime(idx === 0 ? 0.1 : 0.05, impactAt + 0.4);
    osc.connect(filt).connect(g).connect(master);
    osc.start(impactAt - 0.1);
  });

  // Aviso visual del impacto (portal-flash / boom de cámara).
  const flashTimer = window.setTimeout(() => {
    try {
      onImpact?.();
    } catch (e) {
      /* noop */
    }
  }, RISE * 1000);

  let closed = false;
  const stopAll = (fade = 0.8) => {
    if (closed) return;
    closed = true;
    window.clearTimeout(flashTimer);
    try {
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t);
      master.gain.exponentialRampToValueAtTime(0.0001, t + fade);
    } catch (e) {
      /* noop */
    }
    window.setTimeout(() => {
      nodes.forEach((n) => {
        try {
          n.disconnect();
        } catch (e) {
          /* noop */
        }
      });
      ctx.close().catch(() => {});
    }, fade * 1000 + 120);
  };

  return { stop: stopAll };
}
