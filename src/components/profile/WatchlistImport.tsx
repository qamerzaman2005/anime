'use client';

import { useState, useCallback, useRef } from 'react';
import { useAuth } from '@/store/auth';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Upload, FileJson, CheckCircle, AlertCircle, ChevronDown, X } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

interface ParsedEntry {
  title: string;
  status: string;
  rating?: number;
}

interface MatchedEntry extends ParsedEntry {
  animeId?: string;
  posterUrl?: string;
  matched: boolean;
}

const VALID_STATUSES = ['watching', 'completed', 'plan_to_watch', 'favorites', 'on_hold', 'dropped'];
const STATUS_LABELS: Record<string, string> = {
  watching: 'Watching',
  completed: 'Completed',
  plan_to_watch: 'Plan to Watch',
  favorites: 'Favorites',
  on_hold: 'On Hold',
  dropped: 'Dropped',
};

const STATUS_COLORS: Record<string, string> = {
  watching: 'bg-violet-500/20 text-violet-400 border-violet-500/30',
  completed: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  plan_to_watch: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  favorites: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
  on_hold: 'bg-sky-500/20 text-sky-400 border-sky-500/30',
  dropped: 'bg-red-500/20 text-red-400 border-red-500/30',
};

export function WatchlistImport() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [formatOpen, setFormatOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedEntry[]>([]);
  const [matched, setMatched] = useState<MatchedEntry[]>([]);
  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [importedCount, setImportedCount] = useState(0);
  const [importDone, setImportDone] = useState(false);
  const [matchingDone, setMatchingDone] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const reset = useCallback(() => {
    setError(null);
    setParsed([]);
    setMatched([]);
    setImporting(false);
    setImportProgress(0);
    setImportedCount(0);
    setImportDone(false);
    setMatchingDone(false);
    setDragOver(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  const handleFile = useCallback(async (file: File) => {
    if (!file.name.endsWith('.json')) {
      setError('Please upload a .json file');
      return;
    }

    try {
      const text = await file.text();
      const data = JSON.parse(text);

      if (!Array.isArray(data)) {
        setError('JSON must be an array of entries');
        return;
      }

      if (data.length === 0) {
        setError('File contains no entries');
        return;
      }

      const entries: ParsedEntry[] = data.map((item: Record<string, unknown>, i: number) => {
        if (typeof item !== 'object' || item === null || !('title' in item)) {
          return null;
        }
        return {
          title: String(item.title || ''),
          status: VALID_STATUSES.includes(String(item.status || ''))
            ? String(item.status)
            : 'plan_to_watch',
          rating: typeof item.rating === 'number' ? item.rating : undefined,
        };
      }).filter((e: ParsedEntry | null): e is ParsedEntry => e !== null && e.title.length > 0);

      if (entries.length === 0) {
        setError('No valid entries found. Each entry needs a "title" field.');
        return;
      }

      setError(null);
      setParsed(entries);
      setMatched([]);
      setImportDone(false);
      setMatchingDone(false);

      // Start matching
      const matchedEntries: MatchedEntry[] = [];
      for (let i = 0; i < entries.length; i++) {
        try {
          const res = await fetch(`/api/anime?search=${encodeURIComponent(entries[i].title)}&limit=1`);
          const results = await res.json();
          const found = Array.isArray(results) && results.length > 0;
          matchedEntries.push({
            ...entries[i],
            animeId: found ? results[0].id : undefined,
            posterUrl: found ? results[0].posterUrl : undefined,
            matched: found,
          });
        } catch {
          matchedEntries.push({ ...entries[i], matched: false });
        }
      }

      setMatched(matchedEntries);
      setMatchingDone(true);
    } catch {
      setError('Failed to parse JSON file. Please check the file format.');
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragOver(false);
  }, []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleImport = async () => {
    if (!user) return;
    const toImport = matched.filter(m => m.matched);
    if (toImport.length === 0) {
      toast.error('No matched anime to import');
      return;
    }

    setImporting(true);
    setImportProgress(0);
    setImportedCount(0);

    let count = 0;
    for (let i = 0; i < toImport.length; i++) {
      try {
        await fetch('/api/watchlist', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-User-Id': user.id,
          },
          body: JSON.stringify({
            animeId: toImport[i].animeId,
            status: toImport[i].status,
            rating: toImport[i].rating,
          }),
        });
        count++;
      } catch {
        // skip failed entries
      }
      setImportedCount(count);
      setImportProgress(Math.round(((i + 1) / toImport.length) * 100));
    }

    setImporting(false);
    setImportDone(true);
    toast.success(`Successfully imported ${count} anime to your watchlist!`);
  };

  const matchCount = matched.filter(m => m.matched).length;

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 text-primary border-primary/30 hover:bg-primary/10"
        >
          <Upload className="w-4 h-4" /> Import
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-2xl glass-card border-primary/20 bg-surface-2/95 backdrop-blur-xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-xl">Import Watchlist</DialogTitle>
          <DialogDescription>
            Import your anime watchlist from a JSON file
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {/* File Drop Zone */}
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => !matchingDone && fileInputRef.current?.click()}
            className={`relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300 ${
              dragOver
                ? 'border-primary bg-primary/5 scale-[1.01]'
                : 'border-border/60 hover:border-primary/50 hover:bg-primary/5'
            } ${matchingDone ? 'pointer-events-none opacity-60' : ''}`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={handleInputChange}
            />
            <motion.div
              animate={dragOver ? { scale: 1.1, y: -4 } : { scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 300 }}
              className="flex flex-col items-center gap-3"
            >
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${
                dragOver ? 'bg-primary/20' : 'bg-surface-3'
              }`}>
                <FileJson className={`w-7 h-7 transition-colors ${dragOver ? 'text-primary' : 'text-muted-foreground'}`} />
              </div>
              <div>
                <p className="text-sm font-medium">
                  {dragOver ? 'Drop your file here' : 'Drag & drop a JSON file or click to browse'}
                </p>
                <p className="text-xs text-muted-foreground mt-1">.json files only</p>
              </div>
            </motion.div>
          </div>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="flex items-start gap-3 p-3 rounded-lg bg-destructive/10 border border-destructive/20"
              >
                <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-destructive">Invalid File</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{error}</p>
                </div>
                <button onClick={() => setError(null)} className="text-muted-foreground hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Format Example */}
          <Collapsible open={formatOpen} onOpenChange={setFormatOpen}>
            <CollapsibleTrigger className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors w-full">
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${formatOpen ? 'rotate-180' : ''}`} />
              View expected JSON format
            </CollapsibleTrigger>
            <CollapsibleContent>
              <pre className="mt-2 p-3 rounded-lg bg-surface-3/80 text-xs text-muted-foreground overflow-x-auto border border-border/30">
{`[
  { "title": "Attack on Titan", "status": "watching", "rating": 9 },
  { "title": "Demon Slayer", "status": "completed" }
]`}
              </pre>
              <p className="text-[11px] text-muted-foreground mt-1.5">
                Valid statuses: watching, completed, plan_to_watch, favorites, on_hold, dropped
              </p>
            </CollapsibleContent>
          </Collapsible>

          {/* Matching indicator */}
          <AnimatePresence>
            {parsed.length > 0 && !matchingDone && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-3 p-3 rounded-lg bg-primary/5 border border-primary/20"
              >
                <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                <p className="text-sm text-muted-foreground">
                  Matching {parsed.length} entries against AniVerse database...
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Preview Table */}
          <AnimatePresence>
            {matchingDone && matched.length > 0 && !importDone && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-3"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">
                    Preview ({matchCount} of {matched.length} matched)
                  </p>
                  {matchCount < matched.length && (
                    <p className="text-xs text-amber-400">
                      {matched.length - matchCount} not found in database
                    </p>
                  )}
                </div>

                <div className="max-h-64 overflow-y-auto rounded-lg border border-border/30">
                  <table className="w-full text-sm">
                    <thead className="bg-surface-3/80 sticky top-0">
                      <tr>
                        <th className="text-left py-2 px-3 text-xs font-medium text-muted-foreground w-8">#</th>
                        <th className="text-left py-2 px-3 text-xs font-medium text-muted-foreground">Anime</th>
                        <th className="text-left py-2 px-3 text-xs font-medium text-muted-foreground">Status</th>
                        <th className="text-right py-2 px-3 text-xs font-medium text-muted-foreground w-20">Match</th>
                      </tr>
                    </thead>
                    <tbody>
                      {matched.map((entry, i) => (
                        <tr
                          key={i}
                          className={`border-t border-border/20 transition-colors ${
                            !entry.matched ? 'opacity-50' : 'hover:bg-surface-3/40'
                          }`}
                        >
                          <td className="py-2 px-3 text-xs text-muted-foreground">{i + 1}</td>
                          <td className="py-2 px-3">
                            <div className="flex items-center gap-2.5">
                              {entry.posterUrl ? (
                                <img
                                  src={entry.posterUrl}
                                  alt=""
                                  className="w-8 h-11 object-cover rounded shrink-0"
                                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                />
                              ) : (
                                <div className="w-8 h-11 rounded bg-surface-3 shrink-0 flex items-center justify-center">
                                  <FileJson className="w-3.5 h-3.5 text-muted-foreground/50" />
                                </div>
                              )}
                              <span className="text-sm truncate max-w-[200px]">{entry.title}</span>
                            </div>
                          </td>
                          <td className="py-2 px-3">
                            <Badge
                              variant="outline"
                              className={`text-[10px] px-2 py-0 border ${
                                STATUS_COLORS[entry.status] || STATUS_COLORS.plan_to_watch
                              }`}
                            >
                              {STATUS_LABELS[entry.status] || entry.status}
                            </Badge>
                          </td>
                          <td className="py-2 px-3 text-right">
                            {entry.matched ? (
                              <CheckCircle className="w-4 h-4 text-emerald-400 inline-block" />
                            ) : (
                              <X className="w-4 h-4 text-muted-foreground/40 inline-block" />
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Import Progress */}
          <AnimatePresence>
            {importing && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-3 p-4 rounded-lg bg-surface-3/50 border border-border/30"
              >
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Importing...</span>
                  <span className="font-medium">{importedCount}/{matched.filter(m => m.matched).length}</span>
                </div>
                <Progress value={importProgress} className="h-2" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Success */}
          <AnimatePresence>
            {importDone && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-3 p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20"
              >
                <CheckCircle className="w-6 h-6 text-emerald-400 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-emerald-400">Import Complete!</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {importedCount} anime {importedCount === 1 ? 'was' : 'were'} added to your watchlist
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <DialogFooter className="border-t border-border/30 pt-4 mt-2">
          {!importDone && !importing && matchingDone && matchCount > 0 && (
            <Button
              onClick={handleImport}
              className="bg-gradient-to-r from-primary to-pink-500 text-white"
            >
              Import {matchCount} {matchCount === 1 ? 'entry' : 'entries'}
            </Button>
          )}
          {importDone && (
            <Button onClick={() => setOpen(false)} variant="outline">
              Done
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}