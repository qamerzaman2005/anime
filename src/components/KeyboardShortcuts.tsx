'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from '@/store/router';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Keyboard } from 'lucide-react';

const SHORTCUTS = [
  { keys: ['Space', 'K'], desc: 'Play / Pause', context: 'Video Player' },
  { keys: ['F'], desc: 'Toggle Fullscreen', context: 'Video Player' },
  { keys: ['M'], desc: 'Toggle Mute', context: 'Video Player' },
  { keys: ['N'], desc: 'Next Episode', context: 'Video Player' },
  { keys: ['P'], desc: 'Previous Episode', context: 'Video Player' },
  { keys: ['→'], desc: 'Seek Forward 10s', context: 'Video Player' },
  { keys: ['←'], desc: 'Seek Backward 10s', context: 'Video Player' },
  { keys: ['↑'], desc: 'Volume Up', context: 'Video Player' },
  { keys: ['↓'], desc: 'Volume Down', context: 'Video Player' },
  { keys: ['T'], desc: 'Toggle Theater Mode', context: 'Video Player' },
  { keys: ['Esc'], desc: 'Go Back / Exit', context: 'Global' },
  { keys: ['/'], desc: 'Focus Search', context: 'Global' },
];

export function KeyboardShortcuts() {
  const { route } = useRouter();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Don't show in input/textarea
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) return;
      if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setVisible(v => !v);
      }
      if (e.key === 'Escape') setVisible(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  if (!visible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={() => setVisible(false)}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="glass-card bg-card/95 max-w-2xl w-full max-h-[80vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-border">
            <div className="flex items-center gap-2">
              <Keyboard className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-bold">Keyboard Shortcuts</h2>
            </div>
            <button onClick={() => setVisible(false)} className="w-8 h-8 rounded-lg hover:bg-surface-3 flex items-center justify-center transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Shortcuts list */}
          <div className="p-5 overflow-y-auto max-h-[calc(80vh-80px)]">
            <div className="space-y-1">
              {SHORTCUTS.map((s, i) => (
                <motion.div
                  key={s.desc}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-surface-2 transition-colors group"
                >
                  <div>
                    <span className="text-sm font-medium">{s.desc}</span>
                    <span className="text-xs text-muted-foreground ml-2 bg-surface-3 px-2 py-0.5 rounded-full">{s.context}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {s.keys.map((key, ki) => (
                      <span key={key}>
                        {ki > 0 && <span className="text-muted-foreground text-xs mr-1.5">or</span>}
                        <kbd className="min-w-[32px] h-7 px-2 inline-flex items-center justify-center rounded-md bg-surface-3 border border-border text-xs font-mono font-medium group-hover:border-primary/30 group-hover:text-primary transition-colors shadow-sm">
                          {key}
                        </kbd>
                      </span>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
            <p className="text-center text-xs text-muted-foreground mt-4 pt-4 border-t border-border">
              Press <kbd className="px-1.5 py-0.5 rounded bg-surface-3 border border-border text-[10px] font-mono mx-0.5">?</kbd> to toggle this panel · <kbd className="px-1.5 py-0.5 rounded bg-surface-3 border border-border text-[10px] font-mono mx-0.5">Esc</kbd> to close
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// Re-export as default for easy import
export default KeyboardShortcuts;