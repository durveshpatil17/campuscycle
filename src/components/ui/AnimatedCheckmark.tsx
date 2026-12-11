import React from 'react';
import { motion } from 'framer-motion';

export const AnimatedCheckmark: React.FC = () => {
  return (
    <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-sage-100 border border-sage-200">
      <motion.svg
        viewBox="0 0 48 48"
        className="h-11 w-11 text-forest"
        fill="none"
        aria-hidden="true"
      >
        <motion.path
          d="M12 25.5L20.2 33.5L36.5 16"
          stroke="currentColor"
          strokeWidth={3.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1], delay: 0.12 }}
        />
      </motion.svg>
    </div>
  );
};
