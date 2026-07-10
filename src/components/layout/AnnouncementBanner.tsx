'use client';

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export function AnnouncementBanner() {
  const [text, setText] = useState('');
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    fetch('/api/settings')
      .then(r => r.json())
      .then(d => { if (d.announcement) setText(d.announcement); })
      .catch(() => {});
  }, []);

  if (!text || !visible) return null;

  return (
    <div className="bg-gradient-to-r from-primary/20 via-pink-500/20 to-primary/20 border-b border-primary/20">
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-center gap-3 text-sm">
        <span className="text-primary font-medium">{text}</span>
        <button onClick={() => setVisible(false)} className="text-muted-foreground hover:text-foreground transition-colors shrink-0">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}