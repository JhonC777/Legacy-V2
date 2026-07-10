import { motion } from 'framer-motion';

const ease = [0.16, 1, 0.3, 1];

const stats = [
  { value: '847', label: 'proyectos preservados' },
  { value: '12', label: 'instituciones' },
  { value: '4', label: 'categorías' },
];

export default function Stats() {
  return (
    <section className="relative z-20 -mt-12 px-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.5, ease }}
        className="liquid-glass-float mx-auto max-w-[1080px]"
      >
        <div className="liquid-glass-glow" aria-hidden />

        <div className="liquid-glass liquid-glass-panel relative z-[1] grid grid-cols-1 gap-6 px-10 py-9 sm:h-[120px] sm:grid-cols-3 sm:items-center sm:gap-0 sm:py-0">
          {stats.map((stat, index) => (
            <div key={stat.label} className="flex items-center">
              {index > 0 && (
                <div
                  className="hidden h-[48px] w-px sm:block"
                  style={{ background: 'rgba(255, 255, 255, 0.55)' }}
                />
              )}
              <div className="flex-1 text-center">
                <p className="text-[40px] font-light leading-none tracking-[-0.04em] text-[#1d1d1f] sm:text-[48px]">
                  {stat.value}
                </p>
                <p className="mt-1 text-[13px] font-normal text-[#86868b]">
                  {stat.label}
                </p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
