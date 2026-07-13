import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { cosmosFor } from './warp/warpConfig';

const ease = [0.16, 1, 0.3, 1];

/**
 * Llegada — el proyecto preservado.
 *
 * No es "otra página". Es el punto al que se viajó. La escena nace de la luz
 * cálida del warp (silencio) y el contenido se construye por capas, como
 * aterrizar. No hay sensación de carga: cuando la cámara llega, ya está todo.
 */
export default function ProjectDetail({ collection, onBack }) {
  const cosmos = cosmosFor(collection);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onBack?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onBack]);

  if (!collection) return null;

  return (
    <motion.article
      className="pd-root"
      style={{ '--pd-warm': cosmos.warm, '--pd-tint': cosmos.tint }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.9, ease }}
    >
      {/* La luz de llegada: el destino cálido del warp que se disuelve en la sala */}
      <motion.div
        className="pd-arrival-light"
        initial={{ opacity: 1, scale: 1.15 }}
        animate={{ opacity: 0, scale: 1 }}
        transition={{ duration: 1.6, ease, delay: 0.1 }}
        aria-hidden
      />
      <div className="pd-void" aria-hidden />
      <div className="pd-stars" aria-hidden />

      {/* Eco de la lente gravitacional — el destino al que se viajó, ahora en calma */}
      <motion.div
        className="pd-ring"
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 2.4, ease, delay: 0.3 }}
        aria-hidden
      >
        <span className="pd-ring-disk" />
        <span className="pd-ring-halo" />
      </motion.div>

      <motion.button
        type="button"
        className="pd-back"
        onClick={onBack}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1, duration: 0.6, ease }}
      >
        <span aria-hidden>←</span> Volver al archivo
      </motion.button>

      <div className="pd-stage">
        <motion.p
          className="pd-eyebrow"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.8, ease }}
        >
          {collection.year} · {cosmos.name}
        </motion.p>

        <motion.h1
          className="pd-title"
          initial={{ opacity: 0, y: 22, filter: 'blur(10px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ delay: 0.7, duration: 1.0, ease }}
        >
          {collection.title}
        </motion.h1>

        <motion.p
          className="pd-author"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.95, duration: 0.8, ease }}
        >
          {collection.author}
        </motion.p>

        <motion.div
          className="pd-meta"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.15, duration: 0.8, ease }}
        >
          <span>{collection.category}</span>
          <span className="pd-dot" aria-hidden>·</span>
          <span>{collection.count} piezas</span>
          <span className="pd-dot" aria-hidden>·</span>
          <span>{collection.updated}</span>
        </motion.div>

        <motion.p
          className="pd-abstract"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.35, duration: 0.9, ease }}
        >
          {collection.abstract}
        </motion.p>

        {/* Anclas de museo — media real pendiente (VISION.md) */}
        <motion.div
          className="pd-vault"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.6, duration: 0.9, ease }}
        >
          {['Portada', 'Galería', 'Video', 'Entregable'].map((slot) => (
            <div key={slot} className="pd-slot">
              <span className="pd-slot-label">{slot}</span>
              <span className="pd-slot-note">por preservar</span>
            </div>
          ))}
        </motion.div>
      </div>
    </motion.article>
  );
}
