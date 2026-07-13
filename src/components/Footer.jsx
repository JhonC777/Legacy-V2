import { motion } from 'framer-motion';

const ease = [0.16, 1, 0.3, 1];

export default function Footer() {
  return (
    <motion.footer
      id="acerca"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, ease }}
      className="px-6 py-[34px] text-center"
      style={{
        background: 'linear-gradient(180deg, #f5f0e8 0%, #eee6db 100%)',
      }}
    >
      <p className="text-[12px] font-normal text-[#86868b]">
        © 2026 LEGACY. IED Germán Vargas Cantillo.
      </p>
    </motion.footer>
  );
}
