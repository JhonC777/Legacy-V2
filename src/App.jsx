import { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Hero from './components/Hero';
import LegacyLibrary from './components/LegacyLibrary';

const ease = [0.16, 1, 0.3, 1];

export default function App() {
  const [phase, setPhase] = useState('home');

  const handleEnterArchive = useCallback(() => {
    setPhase((current) => (current === 'home' ? 'entering' : current));
  }, []);

  const handleEnterComplete = useCallback(() => {
    setPhase('archive');
  }, []);

  return (
    <div
      className={
        phase === 'archive'
          ? 'h-screen overflow-hidden bg-black'
          : 'h-screen overflow-hidden bg-black'
      }
    >
      <AnimatePresence mode="wait">
        {phase !== 'archive' ? (
          <motion.div
            key="home"
            className="h-screen"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease }}
          >
            <Hero
              phase={phase}
              onEnterArchive={handleEnterArchive}
              onEnterComplete={handleEnterComplete}
            />
          </motion.div>
        ) : (
          <motion.div
            key="archive"
            className="h-screen overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, ease }}
          >
            <LegacyLibrary />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
