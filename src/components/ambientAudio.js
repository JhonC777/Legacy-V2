/**
 * Ambiente interestelar — un dron sintetizado que vive en el archivo.
 *
 * No es música: es la sala. Una nota grave sostenida (dos osciladores
 * ligeramente desafinados que baten muy despacio), un pad armónico que
 * respira con un LFO, y un "viento" de ruido filtrado casi inaudible.
 * La estética de Zimmer en Interstellar: pocas notas, muchísimo espacio.
 *
 * Todo sintetizado con WebAudio — cero archivos. Arranca en silencio y
 * sube con una rampa larga; se puede silenciar/reactivar sin cortar los
 * osciladores (sólo se mueve la ganancia maestra). Respeta reduced-motion.
 */
export function createAmbience() {
  const noop = {
    start() {},
    setMuted() {},
    toggle() {
      return true;
    },
    stop() {},
    isMuted: true,
    available: false,
  };
  if (typeof window === 'undefined') return noop;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return noop;

  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return noop;

  let ctx = null;
  let master = null;
  let started = false;
  let muted = false;
  const LEVEL = 0.16; // techo del ambiente — presente pero nunca invasivo
  let lfoOsc = null;

  const build = () => {
    ctx = new AC();

    master = ctx.createGain();
    master.gain.value = 0.0001;

    // Limitador suave: jamás estridente.
    const soft = ctx.createDynamicsCompressor();
    soft.threshold.value = -20;
    soft.knee.value = 26;
    soft.ratio.value = 3.5;
    master.connect(soft).connect(ctx.destination);

    // Filtro global cálido — recorta agudos, deja pasar el cuerpo grave.
    const warmth = ctx.createBiquadFilter();
    warmth.type = 'lowpass';
    warmth.frequency.value = 900;
    warmth.Q.value = 0.4;
    warmth.connect(master);

    const now = ctx.currentTime;

    // 1 — Fundamental grave (dos sines desafinadas → batido lento y orgánico).
    const roots = [
      { f: 55, g: 0.5 }, // A1
      { f: 55.25, g: 0.5 }, // batido ~0.25 Hz
      { f: 82.5, g: 0.28 }, // quinta
      { f: 110, g: 0.16 }, // octava, brillo tenue
    ];
    roots.forEach(({ f, g }) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const gain = ctx.createGain();
      gain.gain.value = g;
      osc.connect(gain).connect(warmth);
      osc.start(now);
    });

    // 2 — Pad armónico que respira (triángulo suave filtrado por un LFO).
    const pad = ctx.createOscillator();
    pad.type = 'triangle';
    pad.frequency.value = 165; // E3, tercera-quinta flotante
    const padFilt = ctx.createBiquadFilter();
    padFilt.type = 'lowpass';
    padFilt.frequency.value = 420;
    padFilt.Q.value = 6;
    const padGain = ctx.createGain();
    padGain.gain.value = 0.09;
    pad.connect(padFilt).connect(padGain).connect(warmth);
    pad.start(now);

    // LFO: abre y cierra el filtro del pad muy despacio → la sala "respira".
    lfoOsc = ctx.createOscillator();
    lfoOsc.type = 'sine';
    lfoOsc.frequency.value = 0.06; // ~17 s por ciclo
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 180;
    lfoOsc.connect(lfoDepth).connect(padFilt.frequency);
    lfoOsc.start(now);

    // 3 — Viento de fondo: ruido rosa filtrado, casi subliminal.
    const secs = 6;
    const buf = ctx.createBuffer(1, ctx.sampleRate * secs, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02; // integrador → rosa aproximado
      data[i] = last * 3.2;
    }
    const wind = ctx.createBufferSource();
    wind.buffer = buf;
    wind.loop = true;
    const windFilt = ctx.createBiquadFilter();
    windFilt.type = 'bandpass';
    windFilt.frequency.value = 320;
    windFilt.Q.value = 0.7;
    const windGain = ctx.createGain();
    windGain.gain.value = 0.05;
    wind.connect(windFilt).connect(windGain).connect(warmth);
    wind.start(now);
  };

  const rampTo = (target, secs) => {
    if (!ctx || !master) return;
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t);
    master.gain.exponentialRampToValueAtTime(Math.max(0.0001, target), t + secs);
  };

  return {
    available: true,
    get isMuted() {
      return muted;
    },
    start() {
      if (started) return;
      started = true;
      try {
        build();
      } catch (e) {
        started = false;
        return;
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      if (!muted) rampTo(LEVEL, 3.5); // fade-in largo y cinematográfico
    },
    setMuted(next) {
      muted = next;
      if (!started) return;
      if (ctx?.state === 'suspended') ctx.resume().catch(() => {});
      rampTo(next ? 0.0001 : LEVEL, next ? 0.6 : 1.4);
    },
    toggle() {
      this.setMuted(!muted);
      return muted;
    },
    stop() {
      if (!ctx) return;
      rampTo(0.0001, 0.4);
      const c = ctx;
      window.setTimeout(() => c.close().catch(() => {}), 600);
      ctx = null;
      started = false;
    },
  };
}
