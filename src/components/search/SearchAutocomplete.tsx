'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Search, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Anime } from '@/types';

interface SearchAutocompleteProps {
  value: string;
  onSelect: (anime: Anime) => void;
  onClose: () => void;
  visible: boolean;
  onEnterSearch?: () => void;
  anchorRef?: React.RefObject<HTMLDivElement | null>;
}

function highlightMatch(text: string, query: string) {
  if (!query.trim()) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + query.length);
  const after = text.slice(idx + query.length);
  return (
    <>
      {before}
      <span className="text-primary font-semibold">{match}</span>
      {after}
    </>
  );
}

export function SearchAutocomplete({ value, onSelect, onClose, visible, onEnterSearch, anchorRef }: SearchAutocompleteProps) {
  const [results, setResults] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const fetchResults = useCallback(async (query: string) => {
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/anime?search=${encodeURIComponent(query)}&limit=8`);
      const json = await res.json();
      setResults(json.data || []);
      setSelectedIndex(-1);
    } catch {
      setResults([]);
    }
    setLoading(false);
  }, []);

  // Debounced fetch
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!value.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    debounceRef.current = setTimeout(() => {
      fetchResults(value);
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [value, fetchResults]);

  // Click outside to close (checks both dropdown and anchor)
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      const insideDropdown = containerRef.current?.contains(target);
      const insideAnchor = anchorRef?.current?.contains(target);
      if (!insideDropdown && !insideAnchor) {
        onClose();
      }
    };
    if (visible) {
      document.addEventListener('mousedown', handler);
    }
    return () => document.removeEventListener('mousedown', handler);
  }, [visible, onClose, anchorRef]);

  // Keyboard navigation
  useEffect(() => {
    if (!visible) return;
    const handler = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex(prev => Math.max(prev - 1, 0));
          break;
        case 'Enter':
          e.preventDefault();
          if (selectedIndex >= 0 && results[selectedIndex]) {
            onSelect(results[selectedIndex]);
          } else if (onEnterSearch) {
            onEnterSearch();
          }
          break;
        case 'Escape':
          e.preventDefault();
          onClose();
          break;
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [visible, results, selectedIndex, onSelect, onClose, onEnterSearch]);

  // Scroll selected item into view
  useEffect(() => {
    if (selectedIndex >= 0) {
      const el = containerRef.current?.querySelector(`[data-idx="${selectedIndex}"]`);
      el?.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  const hasContent = value.trim().length > 0;
  const showDropdown = visible && hasContent;

  return (
    <AnimatePresence>
      {showDropdown && (
        <motion.div
          ref={containerRef}
          initial={{ opacity: 0, scale: 0.96, y: -4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -4 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          className="absolute top-full mt-2 w-full glass-card rounded-lg overflow-hidden z-50"
        >
          <ScrollArea className="max-h-96">
            {loading ? (
              <div className="p-3 space-y-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="w-8 h-12 rounded shrink-0" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : results.length > 0 ? (
              <div className="py-1">
                {results.map((anime, idx) => (
                  <button
                    key={anime.id}
                    data-idx={idx}
                    onClick={() => onSelect(anime)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`flex items-center gap-3 w-full px-3 py-2.5 transition-colors text-left ${
                      idx === selectedIndex ? 'bg-primary/10' : 'hover:bg-surface-3'
                    }`}
                  >
                    {anime.posterUrl ? (
                      <img
                        src={anime.posterUrl}
                        alt=""
                        className="w-8 h-12 object-cover rounded shrink-0"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                    ) : (
                      <Skeleton className="w-8 h-12 rounded shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {highlightMatch(anime.title, value)}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Badge variant="secondary" className="text-[10px] h-4 px-1.5 font-normal">
                          {anime.type}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          ⭐ {anime.rating.toFixed(1)}
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="py-8 flex flex-col items-center gap-2 text-muted-foreground">
                <Search className="w-8 h-8 opacity-50" />
                <p className="text-sm">No results found</p>
              </div>
            )}
          </ScrollArea>

          {/* Footer hint */}
          {results.length > 0 && (
            <div className="border-t border-border/50 px-3 py-2 flex items-center justify-center gap-1.5">
              <kbd className="px-1.5 py-0.5 bg-surface-3 rounded text-[10px] font-mono text-muted-foreground border border-border/50">Enter</kbd>
              <span className="text-[11px] text-muted-foreground">to search all results</span>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}