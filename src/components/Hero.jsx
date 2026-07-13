import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import LegacyCrystal from './LegacyCrystal';
import EpicBackground from './EpicBackground';
import { playIntroSwell } from './introAudio';

const ease = [0.16, 1, 0.3, 1];

export default function Hero({ phase = 'home', onEnterArchive, onEnterComplete }) {
  const entering = phase === 'entering';

  const sectionRef = useRef(null);
  const introRef = useRef(null);
  const par = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const [impact, setImpact] = useState(false);

  useEffect(() => {
    if (!entering || !onEnterComplete) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const id = window.setTimeout(() => onEnterComplete(), reduced ? 80 : 2000);
    return () => window.clearTimeout(id);
  }, [entering, onEnterComplete]);

  /* Cámara: parallax por capas con inercia. Escribe --par-x/--par-y (rango
     ~[-0.5, 0.5]) y el CSS reparte el desplazamiento según la profundidad. */
  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;

    let raf = 0;
    const onMove = (e) => {
      const r = sec.getBoundingClientRect();
      par.current.tx = (e.clientX - r.left) / r.width - 0.5;
      par.current.ty = (e.clientY - r.top) / r.height - 0.5;
    };
    const tick = () => {
      par.current.x += (par.current.tx - par.current.x) * 0.055;
      par.current.y += (par.current.ty - par.current.y) * 0.055;
      sec.style.setProperty('--par-x', par.current.x.toFixed(4));
      sec.style.setProperty('--par-y', par.current.y.toFixed(4));
      raf = window.requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', onMove);
    raf = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  /* Sonido de apertura — se arma con el primer gesto (autoplay). El swell
     crece ~3s y golpea; el impacto dispara el destello de cámara. */
  useEffect(() => {
    let armed = false;
    const arm = () => {
      if (armed) return;
      armed = true;
      introRef.current = playIntroSwell({ onImpact: () => setImpact(true) });
    };
    window.addEventListener('pointerdown', arm, { once: true });
    window.addEventListener('pointermove', arm, { once: true });
    window.addEventListener('keydown', arm, { once: true });
    return () => {
      window.removeEventListener('pointerdown', arm);
      window.removeEventListener('pointermove', arm);
      window.removeEventListener('keydown', arm);
      introRef.current?.stop(0.5);
    };
  }, []);

  /* Al viajar, el swell se apaga (el warp trae su propia partitura). */
  useEffect(() => {
    if (entering) introRef.current?.stop(0.4);
  }, [entering]);

  return (
    <section
      ref={sectionRef}
      id="inicio"
      className={`archive-hero cinema relative h-screen overflow-hidden bg-black${
        entering ? ' is-entering' : ''
      }${impact ? ' is-impact' : ''}`}
    >
      {/* Capa lejana — el cosmos, con parallax suave y focus-pull de apertura */}
      <div className="hero-layer hero-layer--far">
        <EpicBackground />
      </div>

      {/* God rays desde el núcleo — volumétricos, giran lento */}
      <div className="hero-godrays" aria-hidden />

      {/* Grade cinematográfico: teal/orange, viñeta y aberración cromática */}
      <div className="hero-grade" aria-hidden />
      <div className="hero-vignette" aria-hidden />
      <div className="hero-ca" aria-hidden />

      <div className="portal-flash" aria-hidden />
      <div className="hero-impact-flash" aria-hidden />

      {/* Dolly-in: toda la escena empuja despacio hacia el espectador */}
      <motion.div
        className="hero-archive-content hero-layer hero-layer--near relative z-10 flex h-full flex-col items-center justify-center px-6 text-center"
        initial={{ scale: 1.08 }}
        animate={{ scale: entering ? 1.02 : 1 }}
        transition={{ duration: entering ? 0.6 : 3.2, ease }}
      >
        <motion.div
          className="hero-chrome"
          animate={{ opacity: entering ? 0 : 1, y: entering ? -24 : 0 }}
          transition={{ duration: entering ? 0.45 : 0.6, ease }}
        >
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.0, delay: 0.8, ease }}
            className="hero-eyebrow mb-5"
          >
            ARCHIVO DE PROYECTOS DE GRADO
          </motion.p>

          {/* El wordmark emerge del vacío: desenfoque → nítido, la escala se asienta
              y el interletraje se abre. El gesto de título épico. */}
          <motion.h1
            initial={{
              opacity: 0,
              y: 28,
              scale: 1.12,
              filter: 'blur(18px)',
              letterSpacing: '0.5em',
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              filter: 'blur(0px)',
              letterSpacing: '0.16em',
            }}
            transition={{ duration: 1.8, delay: 1.0, ease }}
            className="hero-title legacy-wordmark"
          >
            <span className="hero-title-sheen">LEGACY</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 1.7, ease }}
            className="hero-subtitle mt-4"
          >
            Donde la excelencia se preserva para siempre.
          </motion.p>
        </motion.div>

        {/* Capa más cercana — el cristal recibe el parallax más marcado */}
        <div className="hero-layer hero-layer--crystal">
          <div className="hero-flare" aria-hidden />
          <LegacyCrystal
            entering={entering}
            onActivate={onEnterArchive}
            disabled={entering}
          />
        </div>

        {/* Invitación con respiración suave — llama sin gritar */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={
            entering
              ? { opacity: 0, y: 8 }
              : { opacity: [0, 0.62, 0.4, 0.62], y: 0 }
          }
          transition={
            entering
              ? { duration: 0.3, ease }
              : {
                  opacity: {
                    delay: 2.9,
                    duration: 4.2,
                    times: [0, 0.25, 0.6, 1],
                    repeat: Infinity,
                    repeatType: 'mirror',
                    ease: 'easeInOut',
                  },
                  y: { duration: 0.6, delay: 2.9, ease },
                }
          }
          className="crystal-portal-hint"
        >
          Entrar al archivo
        </motion.p>
      </motion.div>

      {/* Grano de película — sutil, sobre toda la escena */}
      <div className="hero-grain" aria-hidden />

      {/* Letterbox 2.39:1 — obturador que se abre en la apertura */}
      <div className="hero-bar hero-bar--top" aria-hidden />
      <div className="hero-bar hero-bar--bottom" aria-hidden />
    </section>
  );
}
