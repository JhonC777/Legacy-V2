import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const ease = [0.16, 1, 0.3, 1];

function seededRandom(seed) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

const starRandom = seededRandom(303);
const particleRandom = seededRandom(404);

const distantStars = Array.from({ length: 90 }, (_, i) => {
  const rand = starRandom;
  let top;
  let left;
  let attempts = 0;
  // Keep a soft clear zone around the crystal focus (~50%, 56%)
  const focusY = 56;

  do {
    top = 2 + rand() * 96;
    left = 2 + rand() * 96;
    const dx = left - 50;
    const dy = top - focusY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > 18 || attempts > 8) break;
    attempts += 1;
  } while (true);

  const nearCore = Math.sqrt((left - 50) ** 2 + (top - focusY) ** 2) < 35;
  const size = nearCore && rand() > 0.72 ? 2 : 1;

  return {
    id: i,
    top: `${top}%`,
    left: `${left}%`,
    size,
    opacity: (nearCore ? 0.28 : 0.14) + rand() * 0.4,
    delay: `${-(rand() * 8)}s`,
    duration: `${4 + rand() * 5}s`,
  };
});

const dustMotes = Array.from({ length: 24 }, (_, i) => {
  const rand = particleRandom;
  const angle = rand() * Math.PI * 2;
  const dist = 8 + rand() * 28;
  return {
    id: i,
    top: `${56 + Math.sin(angle) * dist}%`,
    left: `${50 + Math.cos(angle) * dist * 1.15}%`,
    size: 2 + Math.floor(rand() * 4),
    opacity: 0.08 + rand() * 0.18,
    delay: `${-(rand() * 10)}s`,
    duration: `${10 + rand() * 10}s`,
  };
});

const spiralParticles = Array.from({ length: 30 }, (_, i) => {
  const rand = particleRandom;
  const zone = i < 10 ? 'inner' : i < 20 ? 'middle' : 'outer';
  const radius =
    zone === 'inner'
      ? 80 + rand() * 60
      : zone === 'middle'
        ? 140 + rand() * 70
        : 200 + rand() * 80;
  const speed =
    zone === 'inner'
      ? 10 + rand() * 6
      : zone === 'middle'
        ? 14 + rand() * 8
        : 18 + rand() * 12;
  const size =
    zone === 'inner'
      ? 2 + Math.floor(rand() * 2)
      : zone === 'middle'
        ? 2 + Math.floor(rand() * 3)
        : 1 + Math.floor(rand() * 2);

  return {
    id: i,
    zone,
    radius: `${radius}px`,
    speed: `${speed}s`,
    size,
    direction: rand() > 0.5 ? 1 : -1,
    startAngle: `${rand() * 360}deg`,
    delay: `${-(rand() * speed)}s`,
  };
});

function generateStrike(id) {
  const left = Math.random() * 60 + 20;
  const height = Math.random() * 30 + 60;
  const width = Math.random() * 2 + 3;
  const rotation = Math.random() * 30 - 15;
  const opacity = Math.random() * 0.3 + 0.7;
  const duration = Math.random() * 0.12 + 0.08;

  const strike = {
    id,
    left,
    height,
    width,
    rotation,
    opacity,
    duration,
  };

  if (Math.random() < 0.3) {
    const branchSign = Math.random() > 0.5 ? 1 : -1;
    strike.branch = {
      height: Math.random() * 20 + 15,
      width: Math.max(1.5, width - 1),
      rotation: rotation + branchSign * (25 + Math.random() * 25),
      origin: Math.random() * 0.5 + 0.15,
      opacity: opacity * 0.85,
    };
  }

  return strike;
}

function RandomLightning({ enabled }) {
  const [strikes, setStrikes] = useState([]);
  const [screenFlash, setScreenFlash] = useState({ active: false, positions: [] });
  const cancelledRef = useRef(false);

  useEffect(() => {
    if (!enabled) return undefined;

    cancelledRef.current = false;
    const timeouts = [];

    const schedule = (fn, delay) => {
      const id = window.setTimeout(() => {
        if (!cancelledRef.current) fn();
      }, delay);
      timeouts.push(id);
    };

    const triggerFlash = () => {
      document.documentElement.style.setProperty('--storm-flash', '1');
      document.documentElement.style.setProperty('--nebula-boost', '1');

      schedule(() => {
        document.documentElement.style.setProperty('--storm-flash', '0');
        document.documentElement.style.setProperty('--nebula-boost', '0');
      }, 180);
    };

    const flash = () => {
      if (cancelledRef.current) return;

      const boltCount = Math.floor(Math.random() * 3) + 1;
      const flashId = Date.now();
      const newStrikes = Array.from({ length: boltCount }, (_, i) =>
        generateStrike(`${flashId}-${i}`),
      );

      setStrikes(newStrikes);
      setScreenFlash({ active: true, positions: newStrikes.map((s) => s.left) });
      triggerFlash();

      schedule(() => {
        setStrikes([]);
        setScreenFlash({ active: false, positions: [] });
      }, 300);

      schedule(flash, Math.random() * 4000 + 2000);
    };

    schedule(flash, Math.random() * 2000 + 1000);

    return () => {
      cancelledRef.current = true;
      timeouts.forEach((id) => window.clearTimeout(id));
      document.documentElement.style.setProperty('--storm-flash', '0');
      document.documentElement.style.setProperty('--nebula-boost', '0');
    };
  }, [enabled]);

  const cloudIllumination =
    screenFlash.active && screenFlash.positions.length > 0
      ? screenFlash.positions
          .map(
            (pos) =>
              `radial-gradient(circle at ${pos}% 40%, rgba(255,248,220,0.15), transparent 50%)`,
          )
          .join(', ')
      : undefined;

  return (
    <div className="cosmos-lightning-layer absolute inset-0" aria-hidden>
      <div
        className="cosmos-thunder-flash absolute inset-0"
        style={{ opacity: screenFlash.active ? 1 : 0 }}
      />

      <div
        className="cosmos-cloud-illumination absolute inset-0"
        style={{
          opacity: screenFlash.active ? 1 : 0,
          background: cloudIllumination,
        }}
      />

      {strikes.map((strike) => (
        <div
          key={strike.id}
          className="cosmos-lightning-strike absolute"
          style={{ left: `${strike.left}%` }}
        >
          <div
            className="cosmos-lightning-bolt-random"
            style={{
              width: `${strike.width}px`,
              height: `${strike.height}vh`,
              opacity: strike.opacity,
              transform: `rotate(${strike.rotation}deg)`,
              transition: `opacity ${strike.duration}s ease-out`,
            }}
          />

          {strike.branch && (
            <div
              className="cosmos-lightning-branch"
              style={{
                top: `${strike.branch.origin * 100}%`,
                width: `${strike.branch.width}px`,
                height: `${strike.branch.height}vh`,
                opacity: strike.branch.opacity,
                transform: `rotate(${strike.branch.rotation}deg)`,
                transition: `opacity ${strike.duration}s ease-out`,
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

export default function EpicBackground() {
  const [lightningEnabled, setLightningEnabled] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setLightningEnabled(true), 4000);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <div className="absolute inset-0">
      <div className="cosmos-bg pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <motion.div
          className="cosmos-base absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5, ease }}
        />

        <div className="nebula-storm-layer absolute inset-0">
          <motion.div
            className="nebula-focus absolute left-1/2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 2.2, delay: 0.4, ease }}
          >
            <div className="nebula-veil cosmos-animate" />
            <div className="nebula-disk cosmos-animate" />
            <div className="nebula-filament nebula-filament-1 cosmos-animate" />
            <div className="nebula-filament nebula-filament-2 cosmos-animate" />
            <div className="nebula-filament nebula-filament-3 cosmos-animate" />
            <div className="nebula-core cosmos-animate" />
            <div className="nebula-hot-core cosmos-animate" />
            <div className="nebula-arm nebula-arm-1 cosmos-animate" />
            <div className="nebula-arm nebula-arm-2 cosmos-animate" />
            <div className="nebula-arm nebula-arm-3 cosmos-animate" />
            <div className="nebula-arm nebula-arm-4 cosmos-animate" />
            <div className="nebula-arm nebula-arm-5 cosmos-animate" />
            <div className="nebula-arm nebula-arm-6 cosmos-animate" />
          </motion.div>
        </div>

        <motion.div
          className="nebula-stars-layer absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.5, ease }}
        >
          {distantStars.map((star) => (
            <div
              key={`star-${star.id}`}
              className="cosmos-distant-star cosmos-animate absolute rounded-full"
              style={{
                top: star.top,
                left: star.left,
                width: star.size,
                height: star.size,
                '--star-base': star.opacity,
                animationDelay: star.delay,
                animationDuration: star.duration,
              }}
            />
          ))}
          {dustMotes.map((mote) => (
            <div
              key={`dust-${mote.id}`}
              className="nebula-dust-mote cosmos-animate absolute rounded-full"
              style={{
                top: mote.top,
                left: mote.left,
                width: mote.size,
                height: mote.size,
                '--dust-base': mote.opacity,
                animationDelay: mote.delay,
                animationDuration: mote.duration,
              }}
            />
          ))}
        </motion.div>

        <motion.div
          className="spiral-particles-layer absolute left-1/2 top-1/2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 3.5, ease }}
        >
          {spiralParticles.map((particle) => (
            <div
              key={`particle-${particle.id}`}
              className="spiral-particle-orbit cosmos-animate"
              style={{
                '--orbit-radius': particle.radius,
                '--orbit-speed': particle.speed,
                '--orbit-direction': particle.direction,
                '--start-angle': particle.startAngle,
                animationDelay: particle.delay,
              }}
            >
              <div
                className={`spiral-particle spiral-particle-${particle.zone}`}
                style={{
                  width: particle.size,
                  height: particle.size,
                }}
              />
            </div>
          ))}
        </motion.div>

        <RandomLightning enabled={lightningEnabled} />
      </div>
    </div>
  );
}
