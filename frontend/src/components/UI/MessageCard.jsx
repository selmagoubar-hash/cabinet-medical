import React from 'react';
import { Mail } from 'lucide-react';

export default function MessageCard({ sender, message, date, unread }) {
  return (
    <article className="flex items-start gap-3 rounded-xl bg-background p-4 transition hover:bg-primary/5">
      <div className="rounded-full bg-white p-2 text-primary shadow-sm">
        <Mail className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3">
          <h3 className="truncate text-sm font-bold text-text-primary">{sender}</h3>
          <span className="shrink-0 text-xs text-text-secondary">{date}</span>
        </div>
        <p className="mt-1 text-sm text-text-secondary">{message}</p>
      </div>
      {unread && <span className="mt-1 h-2.5 w-2.5 rounded-full bg-danger" />}
    </article>
  );
}
