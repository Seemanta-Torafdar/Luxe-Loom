import { motion, useScroll, useSpring } from 'framer-motion';
import { cn } from '@/utils/cn';

/**
 * Top scroll progress bar using emerald-to-tangerine gradient.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 z-[90] h-[2.5px] origin-left bg-gradient-to-r from-emeraldBrand via-tangerine to-emeraldBrand pointer-events-none"
    />
  );
}

/**
 * Smooth viewport reveal wrapper for sections and feature blocks.
 */
export function RevealSection({ children, className, delay = 0, yOffset = 22 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.48, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const staggerParent = {
  hidden: {},
  visible: (stagger = 0.06) => ({
    transition: {
      staggerChildren: stagger,
    },
  }),
};

const staggerChild = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] },
  },
};

export function StaggerGrid({ children, className, stagger = 0.05 }) {
  return (
    <motion.div
      variants={staggerParent}
      custom={stagger}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 'some' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }) {
  return (
    <motion.div variants={staggerChild} className={cn(className)}>
      {children}
    </motion.div>
  );
}
