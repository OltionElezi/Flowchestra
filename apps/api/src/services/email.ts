/**
 * Email via Resend. When RESEND_API_KEY is empty, emails are SIMULATED (logged) so the
 * whole flow works without a provider; set the key to send for real. Best-effort —
 * callers should not fail their request if email fails.
 */
import { env } from '../env.js';

export interface EmailResult { sent: boolean; simulated: boolean; error?: string }

export async function sendEmail(opts: { to: string | string[]; subject: string; html?: string; text?: string }): Promise<EmailResult> {
  const to = Array.isArray(opts.to) ? opts.to : [opts.to];
  const recipients = to.filter((e) => e && e.includes('@'));
  if (recipients.length === 0) return { sent: false, simulated: true, error: 'no recipients' };

  if (!env.RESEND_API_KEY.trim()) {
    // Simulate — visible in logs, no external call.
    // eslint-disable-next-line no-console
    console.log(`[email simulated] to=${recipients.join(',')} · subject="${opts.subject}"`);
    return { sent: false, simulated: true };
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.RESEND_API_KEY}` },
      body: JSON.stringify({ from: env.EMAIL_FROM, to: recipients, subject: opts.subject, html: opts.html, text: opts.text ?? opts.subject }),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      return { sent: false, simulated: false, error: `Resend ${res.status}: ${detail.slice(0, 200)}` };
    }
    return { sent: true, simulated: false };
  } catch (e) {
    return { sent: false, simulated: false, error: (e as Error).message };
  }
}
