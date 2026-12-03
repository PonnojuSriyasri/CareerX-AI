import React from 'react';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

export const ErrorAlert: React.FC<{
  message: string;
  onRetry?: () => void;
}> = ({ message, onRetry }) => (
  <motion.div
    role="alert"
    initial={{ opacity: 0, y: -6 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
    className="rounded-xl border border-rose-500/40 bg-rose-950/40 px-4 py-3 flex flex-wrap items-center justify-between gap-4 text-sm text-rose-100"
  >
    <span>{message}</span>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="px-3.5 py-2 min-h-[40px] rounded-lg bg-rose-500/20 border border-rose-400/40 text-xs font-medium text-white hover:bg-rose-500/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
      >
        Retry
      </button>
    )}
  </motion.div>
);

export const EmptyPrerequisiteCard: React.FC<{
  title: string;
  description: string;
  ctaLabel: string;
  onAction: () => void;
}> = ({ title, description, ctaLabel, onAction }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
    className="glass-surface-elevated rounded-2xl p-10 text-center space-y-4 max-w-2xl mx-auto my-6"
  >
    <h1 className="font-display text-xl font-semibold text-white">{title}</h1>
    <p className="text-sm text-slate-300 max-w-md mx-auto leading-relaxed">{description}</p>
    <button
      type="button"
      onClick={onAction}
      className="group btn-primary-gradient inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
    >
      {ctaLabel}
      <ArrowRight
        className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </button>
  </motion.div>
);

export const ModuleSkeleton: React.FC = () => (
  <div className="space-y-6" aria-busy="true" aria-label="Loading module">
    <div className="glass-surface skeleton-shimmer rounded-2xl p-6 h-28" />
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="glass-surface skeleton-shimmer rounded-2xl p-6 h-56" />
      <div className="glass-surface skeleton-shimmer rounded-2xl p-6 h-56" />
    </div>
  </div>
);
