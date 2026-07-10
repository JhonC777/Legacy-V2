import { motion } from 'framer-motion';
import LegacyCrystal from './LegacyCrystal';
import EpicBackground from './EpicBackground';

const ease = [0.16, 1, 0.3, 1];

export default function Hero() {
  return (
    <section
      id="inicio"
      className="archive-hero relative h-screen overflow-hidden bg-black"
    >
      <EpicBackground />

      <div className="hero-archive-content relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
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
          className="hero-title"
        >
          LEGACY
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 2.4, ease }}
          className="hero-subtitle mt-4"
        >
          El archivo de los proyectos que merecen ser recordados.
        </motion.p>

        <LegacyCrystal />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 2.6, ease }}
          className="hero-buttons"
        >
          <a href="#proyectos" className="hero-btn-primary">
            Explorar proyectos
            <span className="hero-btn-arrow" aria-hidden="true">
              →
            </span>
          </a>
          <a href="#destacados" className="hero-btn-secondary">
            Ver destacados
          </a>
        </motion.div>
      </div>
    </section>
  );
}
