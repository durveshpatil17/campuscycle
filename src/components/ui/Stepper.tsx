import React from 'react';
import { motion } from 'framer-motion';

interface StepperProps {
  currentStep: number;
  totalSteps: number;
  labels?: string[];
}

export const Stepper: React.FC<StepperProps> = ({
  currentStep,
  totalSteps,
  labels,
}) => {
  const progress = Math.min(100, Math.max(0, (currentStep / totalSteps) * 100));

  return (
    <div className="w-full">
      <div className="flex items-center justify-between text-[12px] font-medium text-ink-muted mb-2">
        <span>
          Step {currentStep} of {totalSteps}
        </span>
        {labels && labels[currentStep - 1] && (
          <span className="text-forest font-semibold">{labels[currentStep - 1]}</span>
        )}
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-sage-100">
        <motion.div
          className="h-full rounded-full bg-forest"
          initial={false}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
};
