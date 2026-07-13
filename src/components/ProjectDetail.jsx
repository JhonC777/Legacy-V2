import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { cosmosFor } from './warp/warpConfig';
import { detailFor } from '../data/projectDetails';

const ease = [0.16, 1, 0.3, 1];

const STATIONS = [
  { id: 'arrival', label: 'Llegada' },
  { id: 'offer', label: 'Qué ofrece' },
  { id: 'context', label: 'Contexto' },
  { id: 'process', label: 'Proceso' },
  { id: 'media', label: 'Piezas' },
  { id: 'archive', label: 'Archivo' },
];

/**
 * Llegada — el proyecto de grado preservado, como un viaje navegable.
 *
 * Responde lo que un jurado pregunta: qué es, qué ofrece, de qué contexto
 * nace, con qué se hizo, qué piezas lo componen y qué queda archivado para
 * descargar. Un backdrop cósmico fijo por el que se navega con la cámara;
 * cada estación de información emerge desde la profundidad al entrar en foco.
 */
export default function ProjectDetail({ collection, onBack }) {
  const cosmos = cosmosFor(collection);
  const detail = detailFor(collection);
  const rootRef = useRef(null);
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({ container: rootRef });

  const ringScale = useTransform(scrollYProgress, [0, 1], [1, 2.8]);
  const ringOpacity = useTransform(scrollYProgress, [0, 0.65, 1], [1, 0.7, 0.12]);
  const starsY = useTransform(scrollYProgress, [0, 1], ['0%', '-26%']);
  const starsScale = useTransform(scrollYProgress, [0, 1], [1, 1.35]);
  const warmOpacity = useTransform(scrollYProgress, [0, 0.25], [0.9, 0]);

  const mx = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const my = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const camX = useTransform(mx, [-0.5, 0.5], [26, -26]);
  const camY = useTransform(my, [-0.5, 0.5], [18, -18]);
  const camXFar = useTransform(mx, [-0.5, 0.5], [12, -12]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onBack?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onBack]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const onMove = (e) => {
      const r = root.getBoundingClientRect();
      mx.set((e.clientX - r.left) / r.width - 0.5);
      my.set((e.clientY - r.top) / r.height - 0.5);
    };
    root.addEventListener('pointermove', onMove);
    return () => root.removeEventListener('pointermove', onMove);
  }, [mx, my]);

  const go = (id) => {
    rootRef.current
      ?.querySelector(`#pd-${id}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (!collection) return null;

  const station = (index) => ({
    className: 'pd-station',
    initial: { opacity: 0, scale: 1.14, filter: 'blur(16px)', y: 46 },
    whileInView: { opacity: 1, scale: 1, filter: 'blur(0px)', y: 0 },
    viewport: { root: rootRef, amount: 0.5, once: false },
    transition: { duration: 1.05, ease },
    onViewportEnter: () => setActive(index),
  });

  const hero = detail.media.hero;

  return (
    <motion.article
      ref={rootRef}
      className="pd-root pd-journey"
      style={{ '--pd-warm': cosmos.warm, '--pd-tint': cosmos.tint }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.9, ease }}
    >
      {/* ── Cámara fija: el cosmos por el que navegamos ── */}
      <div className="pd-camera" aria-hidden>
        <motion.div
          className="pd-arrival-light"
          style={{ opacity: warmOpacity }}
          initial={{ scale: 1.15 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.6, ease }}
        />
        <div className="pd-void" />
        <motion.div
          className="pd-stars"
          style={{ y: starsY, scale: starsScale, x: camXFar }}
        />
        <motion.div
          className="pd-ring"
          style={{ scale: ringScale, opacity: ringOpacity, x: camX, y: camY }}
        >
          <span className="pd-ring-disk" />
          <span className="pd-ring-halo" />
          <span className="pd-ring-photon" />
        </motion.div>
      </div>

      {/* ── HUD persistente ── */}
      <motion.button
        type="button"
        className="pd-back lg"
        onClick={onBack}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.0, duration: 0.6, ease }}
      >
        <span aria-hidden>←</span> Volver al archivo
      </motion.button>

      <motion.div
        className="pd-hud-title"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.6, ease }}
      >
        <span className="pd-hud-live" aria-hidden />
        {collection.short}
      </motion.div>

      <motion.nav
        className="pd-nav"
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1.3, duration: 0.7, ease }}
        aria-label="Navegar el proyecto"
      >
        {STATIONS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className={`pd-nav-dot${active === i ? ' is-active' : ''}`}
            onClick={() => go(s.id)}
            aria-label={s.label}
            aria-current={active === i ? 'true' : undefined}
          >
            <span className="pd-nav-mark" aria-hidden />
            <span className="pd-nav-label">{s.label}</span>
          </button>
        ))}
      </motion.nav>

      {/* ── El viaje ── */}
      <div className="pd-track">
        {/* 1 — Llegada */}
        <motion.section id="pd-arrival" {...station(0)}>
          <p className="pd-eyebrow">
            <span className="pd-eyebrow-live" aria-hidden />
            <span>Archivo preservado</span>
            <span className="pd-dot" aria-hidden>·</span>
            <span>{collection.year}</span>
            <span className="pd-dot" aria-hidden>·</span>
            <span>{cosmos.name}</span>
          </p>
          <h1 className="pd-title">{collection.title}</h1>
          <p className="pd-tagline">{detail.tagline}</p>
          <div className="pd-meta">
            <span className="pd-meta-chip">
              <span className="pd-meta-dot" aria-hidden />
              {collection.category}
            </span>
            <span className="pd-meta-chip">{collection.author}</span>
            <span className="pd-meta-chip">{collection.count} piezas</span>
          </div>
          <p className="pd-scrollcue" aria-hidden>
            Desplázate para recorrer el proyecto
            <span className="pd-scrollcue-arrow">↓</span>
          </p>
        </motion.section>

        {/* 2 — Qué ofrece */}
        <motion.section id="pd-offer" {...station(1)}>
          <span className="pd-station-tag">Qué ofrece</span>
          <h2 className="pd-section-title">La propuesta, en concreto</h2>
          <div className="pd-offer-grid">
            {detail.offer.map((item, i) => (
              <motion.div
                key={i}
                className="pd-offer-card"
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ root: rootRef, amount: 0.6, once: false }}
                transition={{ delay: i * 0.1, duration: 0.7, ease }}
              >
                <span className="pd-offer-num" aria-hidden>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <p className="pd-offer-text">{item}</p>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* 3 — Contexto (abstract / problema) */}
        <motion.section id="pd-context" {...station(2)}>
          <span className="pd-station-tag">Contexto</span>
          <p className="pd-abstract-big">{collection.abstract}</p>
        </motion.section>

        {/* 4 — Proceso y herramientas */}
        <motion.section id="pd-process" {...station(3)}>
          <span className="pd-station-tag">Proceso y herramientas</span>
          <h2 className="pd-section-title">Con qué se construyó</h2>
          <div className="pd-tools">
            {detail.tools.map((t) => (
              <span key={t} className="pd-tool-tag">
                {t}
              </span>
            ))}
          </div>
        </motion.section>

        {/* 5 — Piezas: media real si existe, mockup si no */}
        <motion.section id="pd-media" {...station(4)}>
          <span className="pd-station-tag">Piezas preservadas</span>

          <motion.figure
            className="pd-media-hero"
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ root: rootRef, amount: 0.5, once: false }}
            transition={{ duration: 0.9, ease }}
          >
            {hero.src ? (
              hero.type === 'video' ? (
                <video
                  className="pd-media-el"
                  src={hero.src}
                  poster={hero.poster || undefined}
                  controls
                  playsInline
                  preload="metadata"
                />
              ) : (
                <img className="pd-media-el" src={hero.src} alt={collection.title} />
              )
            ) : (
              <>
                <span className="pd-media-scan" aria-hidden />
                <span className="pd-media-tag" aria-hidden>
                  Video · por preservar
                </span>
                <span className="pd-media-play" aria-hidden>
                  ▶
                </span>
                <figcaption className="pd-media-phrase">
                  <span className="pd-media-phrase-title">
                    Este espacio aguarda una obra excepcional
                  </span>
                  <span className="pd-media-phrase-sub">
                    Aquí se preservará el video del proyecto. Esfuérzate por
                    merecer un lugar en este archivo.
                  </span>
                </figcaption>
                <span className="pd-media-add" aria-hidden>
                  <span aria-hidden>+</span> Media por añadir
                </span>
              </>
            )}
          </motion.figure>

          <div className="pd-media-gallery">
            {detail.media.gallery.map((slot, i) => (
              <motion.figure
                key={slot.label}
                className="pd-media-tile"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ root: rootRef, amount: 0.6, once: false }}
                transition={{ delay: i * 0.08, duration: 0.6, ease }}
              >
                {slot.src ? (
                  <img className="pd-media-el" src={slot.src} alt={slot.label} />
                ) : (
                  <>
                    <span className="pd-media-tile-scan" aria-hidden />
                    <span className="pd-media-tile-glyph" aria-hidden>
                      ❖
                    </span>
                    <figcaption className="pd-media-tile-cap">
                      <span className="pd-media-tile-label">{slot.label}</span>
                      <span className="pd-media-tile-note">por preservar</span>
                    </figcaption>
                  </>
                )}
              </motion.figure>
            ))}
          </div>
        </motion.section>

        {/* 6 — Archivo y descargas */}
        <motion.section id="pd-archive" {...station(5)}>
          <span className="pd-station-tag">Archivo y descargas</span>
          <h2 className="pd-section-title">Lo que queda preservado</h2>
          <ul className="pd-deliverables">
            {detail.deliverables.map((d, i) => {
              const ready = d.status !== 'por preservar' && d.href;
              return (
                <motion.li
                  key={d.label}
                  className={`pd-deliverable${ready ? ' is-ready' : ''}`}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ root: rootRef, amount: 0.7, once: false }}
                  transition={{ delay: i * 0.07, duration: 0.6, ease }}
                >
                  <span className="pd-deliverable-type" aria-hidden>
                    {d.type}
                  </span>
                  <span className="pd-deliverable-label">{d.label}</span>
                  {ready ? (
                    <a
                      className="pd-deliverable-action"
                      href={d.href}
                      download
                    >
                      Descargar <span aria-hidden>↓</span>
                    </a>
                  ) : (
                    <span className="pd-deliverable-status">por preservar</span>
                  )}
                </motion.li>
              );
            })}
          </ul>

          <footer className="pd-signature">
            <span className="pd-signature-line" aria-hidden />
            <span className="pd-signature-mark legacy-wordmark">LEGACY</span>
            <span className="pd-signature-note">
              Donde la excelencia se preserva para siempre
            </span>
          </footer>
        </motion.section>
      </div>
    </motion.article>
  );
}
