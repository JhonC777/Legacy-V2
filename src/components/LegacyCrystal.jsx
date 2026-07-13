import { motion } from 'framer-motion';

const ease = [0.16, 1, 0.3, 1];

export default function LegacyCrystal({
  entering = false,
  onActivate,
  disabled = false,
}) {
  const handleActivate = () => {
    if (disabled || entering || !onActivate) return;
    onActivate();
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.86, y: 44, filter: 'blur(14px)' }}
      animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 1.5, delay: 1.95, ease }}
      className={`legacy-crystal-stage${entering ? ' is-entering' : ''}`}
    >
      <button
        type="button"
        className="legacy-crystal-portal"
        onClick={handleActivate}
        disabled={disabled || entering}
        aria-label="Entrar al archivo a través del cristal"
      >
        <div className={`legacy-crystal-float${entering ? ' is-entering' : ''}`}>
          <div className="legacy-crystal-nebula-halo" aria-hidden />
          <div className="legacy-crystal-shadow" aria-hidden />

          <div className={`legacy-crystal-spin${entering ? ' is-entering' : ''}`}>
            <div className={`legacy-crystal-tilt${entering ? ' is-entering' : ''}`}>
              <div className="legacy-crystal">
                <div className="legacy-crystal-face legacy-crystal-face-front">
                  <div className="legacy-crystal-glass-depth" aria-hidden />
                  <div className="legacy-crystal-caustic" aria-hidden />
                  <div className="legacy-crystal-rim" aria-hidden />
                  <div className="legacy-crystal-catchlight" aria-hidden />
                  <div
                    className="legacy-crystal-catchlight legacy-crystal-catchlight-2"
                    aria-hidden
                  />
                  <div className="legacy-crystal-shine" />
                  <div className="legacy-crystal-shine legacy-crystal-shine-soft" />
                  <div className="legacy-crystal-inclusion legacy-crystal-inclusion-1" />
                  <div className="legacy-crystal-inclusion legacy-crystal-inclusion-2" />
                  <div className="legacy-crystal-inclusion legacy-crystal-inclusion-3" />
                  <span className="legacy-crystal-engraving legacy-wordmark">LEGACY</span>
                </div>

                <div className="legacy-crystal-face legacy-crystal-face-left" />
                <div className="legacy-crystal-face legacy-crystal-face-right" />
                <div className="legacy-crystal-face legacy-crystal-face-back" />

                <div className="legacy-crystal-top-facet" />
                <div className="legacy-crystal-bottom-facet" />
              </div>
            </div>
          </div>
        </div>
      </button>
    </motion.div>
  );
}
