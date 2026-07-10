'use client';

import { useState } from 'react';
import { useAuth } from '@/store/auth';
import { useRouter } from '@/store/router';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { CheckCircle, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

interface VideoReportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  animeTitle: string;
  episodeNumber: number;
  serverName: string;
  animeId: string;
}

const reasons = [
  { value: "Video won't play", label: "Video won't play" },
  { value: 'Video buffers/stutters', label: 'Video buffers/stutters' },
  { value: 'Wrong episode', label: 'Wrong episode' },
  { value: 'Audio out of sync', label: 'Audio out of sync' },
  { value: 'Low quality', label: 'Low quality' },
  { value: 'Other', label: 'Other' },
];

export function VideoReportDialog({ open, onOpenChange, animeTitle, episodeNumber, serverName, animeId }: VideoReportDialogProps) {
  const { user, isAuthenticated } = useAuth();
  const { navigate } = useRouter();
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    if (!reason) return;
    if (!isAuthenticated || !user) {
      navigate({ page: 'login' });
      return;
    }

    setSubmitting(true);
    try {
      const context = `Episode ${episodeNumber} - ${serverName}`;
      const fullReason = details.trim()
        ? `[${context}] ${reason}: ${details}`
        : `[${context}] ${reason}`;

      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-User-Id': user.id },
        body: JSON.stringify({
          targetId: animeId,
          targetType: 'video',
          reason: fullReason,
        }),
      });

      if (res.status === 409) {
        toast.error('You have already reported this video');
        setSubmitting(false);
        return;
      }

      if (!res.ok) {
        toast.error('Failed to submit report');
        setSubmitting(false);
        return;
      }

      setSuccess(true);
      toast.success('Report submitted successfully!');
      setTimeout(() => {
        setSuccess(false);
        setReason('');
        setDetails('');
        onOpenChange(false);
      }, 2000);
    } catch {
      toast.error('Failed to submit report');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = (val: boolean) => {
    if (!val) {
      setReason('');
      setDetails('');
      setSuccess(false);
    }
    onOpenChange(val);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="glass-card border-border sm:max-w-md">
        <AnimatePresence mode="wait">
          {success ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="py-8 flex flex-col items-center gap-3"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.1 }}
              >
                <CheckCircle className="w-16 h-16 text-emerald-400" />
              </motion.div>
              <p className="text-lg font-semibold">Report Submitted!</p>
              <p className="text-sm text-muted-foreground">Thank you for helping us improve</p>
            </motion.div>
          ) : !isAuthenticated ? (
            <motion.div
              key="login"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-6 text-center"
            >
              <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto mb-3" />
              <p className="font-medium mb-2">Please login to report</p>
              <Button onClick={() => navigate({ page: 'login' })} className="bg-gradient-to-r from-primary to-pink-500 text-white">
                Sign In
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <DialogHeader>
                <DialogTitle>Report Video Issue</DialogTitle>
                <DialogDescription className="text-muted-foreground">
                  {animeTitle} &middot; Episode {episodeNumber} &middot; {serverName}
                </DialogDescription>
              </DialogHeader>

              <div className="mt-5 space-y-4">
                <RadioGroup value={reason} onValueChange={setReason} className="gap-2">
                  {reasons.map((r) => (
                    <label
                      key={r.value}
                      className="flex items-center gap-3 rounded-lg p-3 cursor-pointer hover:bg-surface-3 transition-colors"
                    >
                      <RadioGroupItem value={r.value} />
                      <span className="text-sm">{r.label}</span>
                    </label>
                  ))}
                </RadioGroup>

                <Textarea
                  placeholder="Additional details (optional)..."
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  rows={3}
                  className="bg-surface-2 border-border resize-none"
                />
              </div>

              <DialogFooter className="mt-5 gap-2">
                <Button variant="outline" onClick={() => handleClose(false)}>Cancel</Button>
                <Button
                  onClick={handleSubmit}
                  disabled={!reason || submitting}
                  className="bg-gradient-to-r from-destructive/80 to-destructive text-white hover:from-destructive hover:to-destructive/90"
                >
                  {submitting ? 'Submitting...' : 'Submit Report'}
                </Button>
              </DialogFooter>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}