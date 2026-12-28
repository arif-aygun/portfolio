'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LandingPage } from '@/components/landing/LandingPage';
import type { Project } from '@/data/portfolio';
import { IdeLayout } from '@/components/ide/IdeLayout';

/** Switches between the card canvas and the IDE view. */
export function HomeShell({ projects }: { projects: Project[] }) {
  const [mode, setMode] = useState<'landing' | 'ide'>('landing');

  return (
    <div className="w-full text-white">
      <AnimatePresence mode="wait">
        {mode === 'landing' ? (
          <motion.div
            key="landing"
            className="w-full min-h-[100dvh]"
            exit={{ y: -1000, opacity: 0, transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1] } }}
          >
            <LandingPage projects={projects} onEnterIde={() => setMode('ide')} />
          </motion.div>
        ) : (
          <motion.div
            key="ide"
            className="w-full h-[100dvh] fixed inset-0 z-50 overflow-hidden"
            initial={{ y: 1000, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 1000, opacity: 0 }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          >
            <IdeLayout onExit={() => setMode('landing')} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
