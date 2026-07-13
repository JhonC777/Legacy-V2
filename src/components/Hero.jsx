import { useEffect } from 'react';
import { motion } from 'framer-motion';
import LegacyCrystal from './LegacyCrystal';
import EpicBackground from './EpicBackground';

const ease = [0.16, 1, 0.3, 1];

export default function Hero({ phase = 'home', onEnterArchive, onEnterComplete }) {
  const entering = phase === 'entering';

  useEffect(() => {
    if (!entering || !onEnterComplete) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const id = window.setTimeout(() => onEnterComplete(), reduced ? 80 : 2000);
    return () => window.clearTimeout(id);
  }, [entering, onEnterComplete]);

  return (
    <section
      id="inicio"
      className={`archive-hero relative h-screen overflow-hidden bg-black${
        entering ? ' is-entering' : ''
      }`}
    >
      <EpicBackground />

      <div className="portal-flash" aria-hidden />

      <div className="hero-archive-content relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
        <motion.div
          className="hero-chrome"
          animate={{ opacity: entering ? 0 : 1, y: entering ? -24 : 0 }}
          transition={{ duration: entering ? 0.45 : 0.6, ease }}
        >
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 2.0, ease }}
            className="hero-eyebrow mb-5"
          >
            ARCHIVO DE PROYECTOS DE GRADO
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 2.2, ease }}
            className="hero-title legacy-wordmark"
          >
            LEGACY
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 2.4, ease }}
            className="hero-subtitle mt-4"
          >
            Donde la excelencia se preserva para siempre.
          </motion.p>
        </motion.div>

        <LegacyCrystal
          entering={entering}
          onActivate={onEnterArchive}
          disabled={entering}
        />

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: entering ? 0 : 1, y: entering ? 8 : 0 }}
          transition={{
            duration: entering ? 0.3 : 0.6,
            delay: entering ? 0 : 3.4,
            ease,
          }}
          className="crystal-portal-hint"
        >
          Entrar al archivo
        </motion.p>
      </div>
    </section>
  );
}
