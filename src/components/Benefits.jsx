import { motion } from 'framer-motion';

const ease = [0.16, 1, 0.3, 1];

const features = [
  {
    title: 'Archivo permanente',
    description:
      'Conservamos tu proyecto de forma segura para las futuras generaciones.',
    icon: (
      <svg width="42" height="42" viewBox="0 0 42 42" fill="none" aria-hidden>
        <path
          d="M10 12h22v22H10V12z"
          stroke="#d4a574"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M15 12V9a3 3 0 013-3h6a3 3 0 013 3v3"
          stroke="#d4a574"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M16 21h10M16 25h7"
          stroke="#d4a574"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    title: 'Proyectos destacados',
    description:
      'Damos visibilidad a los mejores trabajos a través de una curaduría cuidadosa.',
    icon: (
      <svg width="42" height="42" viewBox="0 0 42 42" fill="none" aria-hidden>
        <path
          d="M21 6l4.2 9.8 10.6.9-8 7 2.5 10.3L21 28.5l-9.3 5.5 2.5-10.3-8-7 10.6-.9L21 6z"
          stroke="#d4a574"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    title: 'Acceso institucional',
    description:
      'Instituciones y estudiantes pueden explorar, aprender e inspirarse.',
    icon: (
      <svg width="42" height="42" viewBox="0 0 42 42" fill="none" aria-hidden>
        <path
          d="M6 18l15-9 15 9v18H6V18z"
          stroke="#d4a574"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M16 36v-10h10v10"
          stroke="#d4a574"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M16 18h10"
          stroke="#d4a574"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease } },
};

function BenefitsBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, #ffffff 0%, #fbf8f5 50%, #f5f0e8 100%)',
        }}
      />
      <div
        className="hero-wave-black absolute -left-[10%] bottom-[8%] rotate-[4deg]"
        style={{
          background:
            'linear-gradient(90deg, rgba(0,0,0,0.55), rgba(29,29,31,0.28), rgba(0,0,0,0))',
        }}
      />
      <div className="gold-line absolute left-[15%] top-[30%] w-[35%] -rotate-[6deg]" />
      <div
        className="absolute left-1/2 top-[20%] h-[200px] w-[500px] -translate-x-1/2"
        style={{
          background:
            'radial-gradient(circle, rgba(212,165,116,0.12), transparent 65%)',
          filter: 'blur(40px)',
        }}
      />
    </div>
  );
}

export default function Benefits() {
  return (
    <section className="relative overflow-hidden px-6 py-32">
      <BenefitsBackground />

      <div className="relative mx-auto grid max-w-[1180px] grid-cols-1 items-start gap-16 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.8, ease }}
        >
          <h2 className="text-[30px] font-semibold leading-[1.05] text-[#1d1d1f] sm:text-[36px]">
            Preserva tu proyecto para el futuro
          </h2>
          <p className="mt-5 max-w-[380px] text-[17px] font-normal leading-relaxed text-[#86868b]">
            Un espacio diseñado para conservar, destacar y compartir los mejores
            trabajos de grado.
          </p>
          <div className="mt-6 h-0.5 w-20 bg-[#d4a574]" />
        </motion.div>

        <motion.div
          className="grid grid-cols-1 gap-5 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3 xl:items-stretch"
          variants={container}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
        >
          {features.map((feature) => (
            <motion.article
              key={feature.title}
              variants={item}
              className="liquid-glass liquid-glass-card flex h-full min-h-[190px] flex-col p-7 transition-all duration-300"
            >
              <div className="mb-4">{feature.icon}</div>
              <h3 className="text-[16px] font-semibold text-[#1d1d1f]">
                {feature.title}
              </h3>
              <p className="mt-3 flex-1 text-[14px] font-normal leading-[1.5] text-[#86868b]">
                {feature.description}
              </p>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
