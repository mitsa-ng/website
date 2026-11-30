import type { contacts } from './schema.js';

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (ch) => ENTITIES[ch]);

export function contactEmailHtml(c: typeof contacts.$inferSelect) {
  return `<h2>New Contact Message</h2>
<p><strong>Name:</strong> ${escapeHtml(c.name)}</p>
<p><strong>Email:</strong> ${escapeHtml(c.email)}</p>
<p><strong>Date:</strong> ${c.createdAt}</p>
<hr>
<p>${escapeHtml(c.message).replace(/\n/g, '<br>')}</p>`;
}
