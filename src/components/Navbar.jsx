import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const ease = [0.16, 1, 0.3, 1];

const links = [
  { label: 'Inicio', href: '#inicio' },
  { label: 'Proyectos', href: '#proyectos' },
  { label: 'Destacados', href: '#destacados' },
  { label: 'Acerca de', href: '#acerca' },
];

export default function Navbar({ forceVisible = false }) {
  const [visible, setVisible] = useState(forceVisible);

  useEffect(() => {
    if (forceVisible) {
      setVisible(true);
      return undefined;
    }

    const onScroll = () => {
      setVisible(window.scrollY > window.innerHeight * 0.75);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [forceVisible]);

  return (
    <motion.nav
      initial={false}
      animate={{
        y: visible ? 0 : -56,
        opacity: visible ? 1 : 0,
      }}
      transition={{ duration: 0.45, ease }}
      className={`nav-glass nav-glass-scrolled fixed inset-x-0 top-0 z-50 flex h-[52px] w-full items-center justify-between ${visible ? 'pointer-events-auto' : 'pointer-events-none'}`}
      aria-hidden={!visible}
    >
      <a
        href="#inicio"
        className="legacy-wordmark relative z-[2] pl-12 text-[17px] font-semibold tracking-[0.22em] text-[#1d1d1f] transition-colors duration-300"
      >
        LEGACY
      </a>

      <div className="relative z-[2] hidden items-center gap-8 pr-12 text-[12px] font-normal md:flex">
        {links.map((link) => (
          <a
            key={link.label}
            href={link.href}
            className="text-[#1d1d1f] transition-colors duration-300 hover:text-[#d4a574]"
          >
            {link.label}
          </a>
        ))}
      </div>
    </motion.nav>
  );
}
