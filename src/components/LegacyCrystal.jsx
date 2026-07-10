import { motion } from 'framer-motion';

const ease = [0.16, 1, 0.3, 1];

export default function LegacyCrystal() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 40 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 1, delay: 3.0, ease }}
      className="legacy-crystal-stage"
    >
      <div className="legacy-crystal-float">
        <div className="legacy-crystal-shadow" aria-hidden />

        <div className="legacy-crystal-spin">
          <div className="legacy-crystal-tilt">
            <div className="legacy-crystal">
              <div className="legacy-crystal-face legacy-crystal-face-front">
                <div className="legacy-crystal-catchlight" aria-hidden />
                <div className="legacy-crystal-shine" />
                <div className="legacy-crystal-inclusion legacy-crystal-inclusion-1" />
                <div className="legacy-crystal-inclusion legacy-crystal-inclusion-2" />
                <div className="legacy-crystal-inclusion legacy-crystal-inclusion-3" />
                <span className="legacy-crystal-engraving">LEGACY</span>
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
    </motion.div>
  );
}
