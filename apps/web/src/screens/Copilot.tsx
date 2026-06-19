/**
 * Copilot — grounded read-only Q&A over live tenant data (answer-first, with the
 * supporting facts in mono). Calls POST /copilot/ask.
 */
import { useState } from 'react';
import { api } from '../lib/api';
import { Button, Card } from '../components/ui';

interface Answer { answer: string; facts: { label: string; value: string }[]; source: string }

export function Copilot() {
  const [q, setQ] = useState('Can we host 220 people?');
  const [a, setA] = useState<Answer | null>(null);
  const [busy, setBusy] = useState(false);

  const ask = async () => {
    if (!q.trim()) return;
    setBusy(true);
    try { setA(await api<Answer>('/copilot/ask', { method: 'POST', body: JSON.stringify({ question: q }) })); }
    finally { setBusy(false); }
  };

  return (
    <div style={{ maxWidth: 720, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Card style={{ padding: 18 }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <input
            value={q} onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && ask()}
            placeholder="Ask about capacity, availability, inventory…"
            style={{
              flex: 1, padding: '10px 12px', borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-default)', fontSize: 'var(--text-md)', outline: 'none',
            }}
          />
          <Button onClick={ask} disabled={busy}>{busy ? 'Thinking…' : 'Ask'}</Button>
        </div>
      </Card>

      {a && (
        <Card style={{ padding: 18 }}>
          <div style={{ fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--text-strong)', marginBottom: 12 }}>
            {a.answer}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {a.facts.map((f) => (
              <span key={f.label} style={{
                display: 'inline-flex', gap: 8, padding: '6px 12px', borderRadius: 'var(--radius-sm)',
                background: 'var(--surface-sunken)', fontSize: 'var(--text-sm)',
              }}>
                <span style={{ color: 'var(--text-muted)' }}>{f.label}</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-strong)', fontWeight: 600 }}>{f.value}</span>
              </span>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
