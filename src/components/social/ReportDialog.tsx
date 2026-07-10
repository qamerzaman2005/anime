'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Flag, Send, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/store/auth';
import { useRouter } from '@/store/router';

interface Props {
  targetId: string;
  targetType: 'comment' | 'user' | 'anime';
  targetName?: string;
}

const REASONS = [
  'Spam or misleading',
  'Inappropriate content',
  'Harassment or bullying',
  'Copyright violation',
  'Spoiler (unmarked)',
  'Other',
] as const;

export function ReportDialog({ targetId, targetType, targetName }: Props) {
  const { isAuthenticated, user } = useAuth();
  const { navigate } = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (!isAuthenticated || !user) {
      setOpen(false);
      navigate({ page: 'login' });
      return;
    }
    if (!reason) {
      toast.error('Please select a reason');
      return;
    }
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-User-Id': user.id },
        body: JSON.stringify({
          targetId,
          targetType,
          reason,
          details,
        }),
      });
      if (res.ok) {
        setSubmitted(true);
        toast.success('Report submitted. Thank you for helping improve AniVerse!');
        setTimeout(() => {
          setOpen(false);
          setSubmitted(false);
          setReason('');
          setDetails('');
        }, 2000);
      }
    } catch {
      toast.error('Failed to submit report');
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          className="text-xs text-muted-foreground hover:text-destructive transition-colors flex items-center gap-1"
          title="Report"
        >
          <Flag className="w-3 h-3" />
          Report
        </button>
      </DialogTrigger>
      <DialogContent className="glass-card bg-card border-border max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Flag className="w-4 h-4 text-destructive" />
            Report {targetType}
          </DialogTitle>
          <DialogDescription>
            {targetName && `Reporting: "${targetName}"`}
            {targetType === 'comment' && ' Help us keep the community clean and respectful.'}
            {targetType === 'user' && ' Report users who violate our community guidelines.'}
            {targetType === 'anime' && ' Report incorrect information or broken links.'}
          </DialogDescription>
        </DialogHeader>

        {submitted ? (
          <div className="py-8 text-center">
            <CheckCircle2 className="w-12 h-12 text-green-400 mx-auto mb-3" />
            <p className="font-medium">Report Submitted</p>
            <p className="text-sm text-muted-foreground mt-1">Our team will review this shortly.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Reason selection */}
            <div>
              <p className="text-sm font-medium mb-2">Reason</p>
              <div className="grid grid-cols-2 gap-2">
                {REASONS.map((r) => (
                  <button
                    key={r}
                    onClick={() => setReason(r)}
                    className={`text-xs px-3 py-2 rounded-lg border transition-all ${
                      reason === r
                        ? 'border-destructive bg-destructive/10 text-destructive'
                        : 'border-border/50 text-muted-foreground hover:border-destructive/30 hover:text-foreground'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Additional details */}
            <div>
              <p className="text-sm font-medium mb-2">Additional Details (optional)</p>
              <Textarea
                placeholder="Provide more context..."
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                className="min-h-[80px] bg-surface-2 border-border resize-none text-sm"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                variant="destructive"
                className="gap-1"
                onClick={handleSubmit}
                disabled={!reason}
              >
                <Send className="w-3.5 h-3.5" /> Submit Report
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}