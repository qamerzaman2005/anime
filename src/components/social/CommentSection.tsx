'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/store/auth';
import { useRouter } from '@/store/router';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { ThumbsUp, ThumbsDown, MessageCircle, Send, ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import type { Comment } from '@/types';
import { ReportDialog } from '@/components/social/ReportDialog';

interface Props {
  animeId: string;
  episodeId?: string;
}

export function CommentSection({ animeId, episodeId }: Props) {
  const { user, isAuthenticated } = useAuth();
  const { navigate } = useRouter();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [expandedReplies, setExpandedReplies] = useState<Set<string>>(new Set());

  const fetchComments = () => {
    const params = new URLSearchParams({ animeId });
    if (episodeId) params.set('episodeId', episodeId);
    fetch(`/api/comments?${params}`)
      .then(r => r.json()).then(d => { setComments(d || []); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchComments(); }, [animeId, episodeId]);

  const handleSubmit = async () => {
    if (!isAuthenticated || !user) { navigate({ page: 'login' }); return; }
    if (!newComment.trim()) { toast.error('Comment cannot be empty'); return; }
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-User-Id': user.id },
        body: JSON.stringify({ animeId, episodeId, content: newComment }),
      });
      const comment = await res.json();
      if (res.ok) { setComments([comment, ...comments]); setNewComment(''); toast.success('Comment posted!'); }
    } catch { toast.error('Failed to post comment'); }
  };

  const handleReply = async (parentId: string) => {
    if (!isAuthenticated || !user || !replyText.trim()) return;
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-User-Id': user.id },
        body: JSON.stringify({ animeId, episodeId, parentId, content: replyText }),
      });
      const reply = await res.json();
      if (res.ok) {
        setComments(comments.map(c => c.id === parentId ? { ...c, replies: [...(c.replies || []), reply] } : c));
        setReplyText('');
        setReplyingTo(null);
        toast.success('Reply posted!');
      }
    } catch { toast.error('Failed to post reply'); }
  };

  const toggleReplies = (id: string) => {
    const next = new Set(expandedReplies);
    if (next.has(id)) next.delete(id); else next.add(id);
    setExpandedReplies(next);
  };

  if (loading) return <div className="space-y-4">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}</div>;

  return (
    <div className="space-y-4">
      {/* New comment */}
      <div className="glass-card p-4">
        <div className="flex gap-3">
          <Avatar className="w-8 h-8 shrink-0">
            <AvatarImage src={user?.avatar} />
            <AvatarFallback>{user?.username?.charAt(0) || '?'}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <Textarea
              placeholder={isAuthenticated ? 'Write a comment...' : 'Sign in to comment'}
              value={newComment}
              onChange={e => setNewComment(e.target.value)}
              className="min-h-[80px] bg-surface-2 border-border resize-none"
              disabled={!isAuthenticated}
            />
            <div className="flex justify-end mt-2">
              <Button size="sm" onClick={handleSubmit} disabled={!isAuthenticated || !newComment.trim()} className="gap-1 bg-gradient-to-r from-primary to-pink-500 text-white">
                <Send className="w-3.5 h-3.5" /> Post
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Comments list */}
      <div className="space-y-3">
        {comments.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No comments yet. Be the first!</p>
          </div>
        )}
        {comments.map((comment, i) => (
          <motion.div
            key={comment.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass-card p-4"
          >
            <div className="flex gap-3">
              <Avatar className="w-8 h-8 shrink-0">
                <AvatarImage src={comment.user?.avatar} />
                <AvatarFallback>{comment.user?.username?.charAt(0) || '?'}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium">{comment.user?.username || 'Anonymous'}</span>
                  <span className="text-xs text-muted-foreground">{new Date(comment.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="text-sm leading-relaxed">{comment.content}</p>
                <div className="flex items-center gap-3 mt-2">
                  <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors">
                    <ThumbsUp className="w-3.5 h-3.5" /> {comment.upvotes}
                  </button>
                  <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors">
                    <ThumbsDown className="w-3.5 h-3.5" /> {comment.downvotes}
                  </button>
                  {isAuthenticated && (
                    <button onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)} className="text-xs text-muted-foreground hover:text-primary transition-colors">
                      Reply
                    </button>
                  )}
                  {comment.replies && comment.replies.length > 0 && (
                    <button onClick={() => toggleReplies(comment.id)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors">
                      {expandedReplies.has(comment.id) ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      {comment.replies.length} replies
                    </button>
                  )}
                  <ReportDialog targetId={comment.id} targetType="comment" targetName={comment.content.slice(0, 30)} />
                </div>

                {/* Reply input */}
                {replyingTo === comment.id && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-3 flex gap-2">
                    <Textarea
                      placeholder="Write a reply..."
                      value={replyText}
                      onChange={e => setReplyText(e.target.value)}
                      className="min-h-[60px] bg-surface-2 border-border resize-none text-sm"
                      autoFocus
                    />
                    <Button size="sm" onClick={() => handleReply(comment.id)} disabled={!replyText.trim()} className="shrink-0">
                      <Send className="w-3.5 h-3.5" />
                    </Button>
                  </motion.div>
                )}

                {/* Replies */}
                <AnimatePresence>
                  {expandedReplies.has(comment.id) && comment.replies && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-3 space-y-2 pl-2 border-l-2 border-primary/20"
                    >
                      {comment.replies.map(reply => (
                        <div key={reply.id} className="flex gap-2">
                          <Avatar className="w-6 h-6 shrink-0">
                            <AvatarImage src={reply.user?.avatar} />
                            <AvatarFallback className="text-[10px]">{reply.user?.username?.charAt(0) || '?'}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-medium">{reply.user?.username}</span>
                              <span className="text-[10px] text-muted-foreground">{new Date(reply.createdAt).toLocaleDateString()}</span>
                            </div>
                            <p className="text-xs leading-relaxed">{reply.content}</p>
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}