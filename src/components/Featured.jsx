import { motion } from 'framer-motion';

const ease = [0.16, 1, 0.3, 1];

const projects = [
  {
    title: 'Diseño de sistema de identidad visual',
    author: 'María José Bertel',
    category: 'Diseño gráfico',
    gradient:
      'linear-gradient(135deg, #f5f0e8 0%, #ffffff 40%, #e8d7c0 100%)',
    accent:
      'radial-gradient(ellipse at 80% 30%, rgba(255,255,255,0.9) 0%, transparent 55%)',
  },
  {
    title: 'Modelo de aprendizaje autónomo para estudiantes',
    author: 'Andrés Felipe Martínez',
    category: 'Ingeniería',
    gradient:
      'linear-gradient(135deg, #ffffff 0%, #e8e0d5 50%, #f6eadb 100%)',
    accent:
      'linear-gradient(45deg, transparent 30%, rgba(29,29,31,0.06) 50%, transparent 70%)',
  },
  {
    title: 'Arquitectura bioclimática en contextos tropicales',
    author: 'Valentina Díaz',
    category: 'Arquitectura',
    gradient:
      'linear-gradient(135deg, #e8d7c0 0%, #ffffff 45%, #cdbb9f 100%)',
    accent:
      'linear-gradient(135deg, rgba(29,29,31,0.08) 0%, transparent 45%)',
  },
];

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const card = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease } },
};

export default function Featured() {
  return (
    <section
      id="proyectos"
      className="relative overflow-hidden bg-[#faf9f7] px-6 pb-[100px] pt-[110px]"
    >
      <div
        className="pointer-events-none absolute left-1/2 top-[-200px] h-[400px] w-[600px] -translate-x-1/2"
        style={{
          background:
            'radial-gradient(circle, rgba(212,165,116,0.1), transparent 65%)',
          filter: 'blur(40px)',
        }}
        aria-hidden
      />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.8, ease }}
        className="relative text-center"
      >
        <h2
          id="destacados"
          className="text-[32px] font-semibold tracking-[-0.03em] text-[#1d1d1f] sm:text-[40px]"
        >
          Proyectos destacados
        </h2>
        <p className="mt-3 text-[17px] font-normal text-[#86868b]">
          Lo mejor del archivo, seleccionado con cuidado.
        </p>
      </motion.div>

      <motion.div
        className="relative mx-auto mt-12 grid max-w-[1180px] grid-cols-1 gap-[26px] md:grid-cols-3"
        variants={container}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-60px' }}
      >
        {projects.map((project) => (
          <motion.article
            key={project.title}
            variants={card}
            className="liquid-glass liquid-glass-card group overflow-hidden transition-all duration-[350ms] ease-out"
          >
            <div className="relative h-[180px] overflow-hidden">
              <div
                className="absolute inset-0"
                style={{ background: project.gradient }}
              />
              <div
                className="absolute inset-0"
                style={{ background: project.accent }}
              />
            </div>

            <div className="relative p-6">
              <h3 className="pr-12 text-[17px] font-semibold leading-[1.25] text-[#1d1d1f]">
                {project.title}
              </h3>
              <p className="mt-2 text-[14px] font-normal text-[#86868b]">
                {project.author}
              </p>
              <span className="mt-4 inline-block rounded-full border border-[rgba(212,165,116,0.28)] bg-[rgba(212,165,116,0.1)] px-3 py-[5px] text-[11px] text-[#c98f56]">
                {project.category}
              </span>

              <button
                type="button"
                aria-label={`Ver ${project.title}`}
                className="liquid-glass liquid-glass-button absolute bottom-[22px] right-[22px] z-[3] flex h-11 w-11 items-center justify-center text-[15px] font-medium text-[#1d1d1f]"
              >
                →
              </button>
            </div>
          </motion.article>
        ))}
      </motion.div>
    </section>
  );
}
