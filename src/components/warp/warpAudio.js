/**
 * Warp to Memory — audio sintetizado (WebAudio, sin archivos).
 *
 * La partitura sigue la física del viaje, no la ilustra:
 *   inicio    grave profundo (un motor que despierta)
 *   acelera   zumbido creciente que se tensa
 *   pico      silencio casi absoluto — el sobrecogimiento de 2001 / Interstellar
 *   llegada   un impacto sutil, como aterrizar
 *
 * Se dispara desde el click (gesto de usuario → autoplay permitido).
 * Respeta prefers-reduced-motion y limpia todos los nodos al terminar.
 */
export function playWarp({ totalMs = 2200 } = {}) {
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
  const T = totalMs / 1000;
  const nodes = [];
  const keep = (n) => {
    nodes.push(n);
    return n;
  };

  // Bus maestro con un limitador suave — nunca estridente, siempre atmosférico.
  const master = keep(ctx.createGain());
  master.gain.value = 0.0001;
  const soft = keep(ctx.createDynamicsCompressor());
  soft.threshold.value = -18;
  soft.knee.value = 24;
  soft.ratio.value = 3;
  master.connect(soft).connect(ctx.destination);

  // Envolvente de sala: entra, se tensa, ENMUDECE en el pico, golpea al llegar.
  const g = master.gain;
  g.setValueAtTime(0.0001, now);
  g.exponentialRampToValueAtTime(0.55, now + T * 0.12); // despierta el motor
  g.exponentialRampToValueAtTime(0.85, now + T * 0.5); // se tensa al acelerar
  g.exponentialRampToValueAtTime(0.04, now + T * 0.72); // silencio casi absoluto
  g.setValueAtTime(0.04, now + T * 0.82);
  g.exponentialRampToValueAtTime(0.7, now + T * 0.86); // impacto de llegada
  g.exponentialRampToValueAtTime(0.0001, now + T + 0.5);

  // 1 — Grave profundo: un sub que sube de tono conforme cae el espacio.
  const sub = keep(ctx.createOscillator());
  sub.type = 'sine';
  sub.frequency.setValueAtTime(36, now);
  sub.frequency.exponentialRampToValueAtTime(72, now + T * 0.7);
  const subGain = keep(ctx.createGain());
  subGain.gain.value = 0.6;
  sub.connect(subGain).connect(master);
  sub.start(now);
  sub.stop(now + T + 0.6);

  // 2 — Zumbido creciente: banda que se abre al acelerar y se cierra en el pico.
  const hum = keep(ctx.createOscillator());
  hum.type = 'sawtooth';
  hum.frequency.setValueAtTime(70, now);
  hum.frequency.exponentialRampToValueAtTime(180, now + T * 0.6);
  const band = keep(ctx.createBiquadFilter());
  band.type = 'bandpass';
  band.Q.value = 7;
  band.frequency.setValueAtTime(160, now);
  band.frequency.exponentialRampToValueAtTime(2200, now + T * 0.55);
  band.frequency.exponentialRampToValueAtTime(300, now + T * 0.72);
  const humGain = keep(ctx.createGain());
  humGain.gain.value = 0.22;
  hum.connect(band).connect(humGain).connect(master);
  hum.start(now);
  hum.stop(now + T + 0.4);

  // 3 — Viento de warp: ruido filtrado que fluye hacia la velocidad luz.
  const noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * (T + 1)), ctx.sampleRate);
  const data = noiseBuf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.7;
  const wind = keep(ctx.createBufferSource());
  wind.buffer = noiseBuf;
  const windFilt = keep(ctx.createBiquadFilter());
  windFilt.type = 'bandpass';
  windFilt.Q.value = 0.8;
  windFilt.frequency.setValueAtTime(400, now);
  windFilt.frequency.exponentialRampToValueAtTime(3200, now + T * 0.55);
  windFilt.frequency.exponentialRampToValueAtTime(600, now + T * 0.75);
  const windGain = keep(ctx.createGain());
  windGain.gain.setValueAtTime(0.0001, now);
  windGain.gain.exponentialRampToValueAtTime(0.18, now + T * 0.45);
  windGain.gain.exponentialRampToValueAtTime(0.01, now + T * 0.72);
  wind.connect(windFilt).connect(windGain).connect(master);
  wind.start(now);
  wind.stop(now + T + 0.4);

  // 4 — Impacto de llegada: un thud grave + un breve destello de aire.
  const impactAt = now + T * 0.84;
  const thud = keep(ctx.createOscillator());
  thud.type = 'sine';
  thud.frequency.setValueAtTime(120, impactAt);
  thud.frequency.exponentialRampToValueAtTime(45, impactAt + 0.35);
  const thudGain = keep(ctx.createGain());
  thudGain.gain.setValueAtTime(0.0001, impactAt);
  thudGain.gain.exponentialRampToValueAtTime(0.5, impactAt + 0.02);
  thudGain.gain.exponentialRampToValueAtTime(0.0001, impactAt + 0.6);
  thud.connect(thudGain).connect(master);
  thud.start(impactAt);
  thud.stop(impactAt + 0.7);

  const air = keep(ctx.createBufferSource());
  air.buffer = noiseBuf;
  const airFilt = keep(ctx.createBiquadFilter());
  airFilt.type = 'highpass';
  airFilt.frequency.value = 1800;
  const airGain = keep(ctx.createGain());
  airGain.gain.setValueAtTime(0.0001, impactAt);
  airGain.gain.exponentialRampToValueAtTime(0.14, impactAt + 0.015);
  airGain.gain.exponentialRampToValueAtTime(0.0001, impactAt + 0.3);
  air.connect(airFilt).connect(airGain).connect(master);
  air.start(impactAt);
  air.stop(impactAt + 0.4);

  let closed = false;
  const cleanup = () => {
    if (closed) return;
    closed = true;
    nodes.forEach((n) => {
      try {
        n.disconnect();
      } catch (e) {
        /* nodo ya libre */
      }
    });
    ctx.close().catch(() => {});
  };
  const closeTimer = window.setTimeout(cleanup, (T + 0.8) * 1000);

  return {
    stop() {
      window.clearTimeout(closeTimer);
      try {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05);
      } catch (e) {
        /* contexto cerrado */
      }
      window.setTimeout(cleanup, 120);
    },
  };
}
