export interface MailItem { id: string; category: 'friends' | 'strangers' | 'important'; title: string; content: string; isRead: boolean; isLocked: boolean; createdAt: number; }

export function deliverMail(inbox: MailItem[], mail: MailItem) {
  if (mail.category === 'important') return { inbox: [...inbox, mail] };
  const partition = inbox.filter(m => m.category === mail.category);
  if (partition.length < 50) return { inbox: [...inbox, mail] };
  const evict = partition.filter(m => !m.isLocked && m.isRead).sort((a, b) => a.createdAt - b.createdAt)[0];
  if (!evict) return { bounced: true as const, reason: 'MAILBOX_FULL_NON_EVICTABLE' as const };
  return { inbox: [...inbox.filter(m => m.id !== evict.id), mail] };
}
