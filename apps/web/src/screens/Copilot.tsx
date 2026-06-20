/**
 * Copilot — a grounded multi-turn chat over live tenant data. Each turn is answered
 * answer-first with the supporting facts in mono; prior turns are sent back as history
 * so follow-ups work ("what about 300?", "and chairs?"). Calls POST /copilot/ask.
 */
import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../auth/AuthContext';
import { Button, Card } from '../components/ui';

interface Fact { label: string; value: string }
interface Msg { role: 'user' | 'assistant'; content: string; facts?: Fact[] }

const SUGGESTIONS = [
  'Can we host 220 people?',
  'How many chairs and microphones are free?',
  'Which spaces are available on floor 0?',
  'We have 300 guests — what are our options?',
];

const GREETING: Msg = {
  role: 'assistant',
  content: "I'm your operations copilot. Ask about capacity, availability, inventory or conflicts — I answer from live workspace data.",
};

export function Copilot() {
  const { activeTenant } = useAuth();
  const storeKey = `fc_copilot_${activeTenant?.id ?? 'none'}`;
  // Resume the last conversation for this workspace.
  const [messages, setMessages] = useState<Msg[]>(() => {
    try {
      const saved = localStorage.getItem(storeKey);
      const parsed = saved ? (JSON.parse(saved) as Msg[]) : null;
      return parsed && parsed.length ? parsed : [GREETING];
    } catch { return [GREETING]; }
  });
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Persist the conversation per workspace so it survives reloads / navigation.
  useEffect(() => {
    try { localStorage.setItem(storeKey, JSON.stringify(messages.slice(-40))); } catch { /* ignore */ }
  }, [messages, storeKey]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy]);

  const send = async (text: string) => {
    const question = text.trim();
    if (!question || busy) return;
    // History = the real conversation so far (drop the greeting), oldest → newest.
    const history = messages
      .filter((m) => m !== GREETING)
      .map((m) => ({ role: m.role, content: m.content }));
    setMessages((m) => [...m, { role: 'user', content: question }]);
    setQ('');
    setBusy(true);
    try {
      const a = await api<{ answer: string; facts: Fact[] }>('/copilot/ask', {
        method: 'POST',
        body: JSON.stringify({ question, history }),
      });
      setMessages((m) => [...m, { role: 'assistant', content: a.answer, facts: a.facts }]);
    } catch {
      setMessages((m) => [...m, { role: 'assistant', content: 'Sorry — I could not answer that just now. Try again.' }]);
    } finally {
      setBusy(false);
    }
  };

  const reset = () => { setMessages([GREETING]); try { localStorage.removeItem(storeKey); } catch { /* ignore */ } };

  return (
    <div style={{ maxWidth: 760, height: 'calc(100vh - var(--topbar-h) - 56px)', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600 }}>
          Operations copilot
        </div>
        {messages.length > 1 && (
          <button onClick={reset} style={{ border: '1px solid var(--border-default)', background: 'var(--surface-card)', color: 'var(--text-muted)', borderRadius: 'var(--radius-sm)', padding: '4px 10px', fontSize: 'var(--text-sm)', cursor: 'pointer' }}>
            New chat
          </button>
        )}
      </div>

      {/* Conversation */}
      <Card style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {messages.map((m, i) => (
            <div key={i} data-testid={`msg-${m.role}`} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
              <div style={{
                maxWidth: '82%', padding: '10px 14px', borderRadius: 'var(--radius-md)',
                background: m.role === 'user' ? 'var(--tenant-accent)' : 'var(--surface-sunken)',
                color: m.role === 'user' ? 'var(--text-on-accent)' : 'var(--text-strong)',
                fontSize: 'var(--text-md)', lineHeight: 1.5,
              }}>
                <div>{m.content}</div>
                {m.facts && m.facts.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                    {m.facts.map((f) => (
                      <span key={f.label} style={{
                        display: 'inline-flex', gap: 6, padding: '4px 10px', borderRadius: 'var(--radius-sm)',
                        background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', fontSize: 'var(--text-xs)',
                      }}>
                        <span style={{ color: 'var(--text-muted)' }}>{f.label}</span>
                        <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-strong)', fontWeight: 600 }}>{f.value}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          {busy && (
            <div style={{ alignSelf: 'flex-start', padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'var(--surface-sunken)', color: 'var(--text-muted)', fontSize: 'var(--text-md)' }}>
              Thinking…
            </div>
          )}
        </div>

        {/* Suggestions (only on a fresh chat) */}
        {messages.length === 1 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, padding: '0 18px 14px' }}>
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => send(s)} style={{
                border: '1px solid var(--border-default)', background: 'var(--surface-card)', color: 'var(--text-body)',
                borderRadius: 'var(--radius-pill)', padding: '6px 12px', fontSize: 'var(--text-sm)', cursor: 'pointer',
              }}>{s}</button>
            ))}
          </div>
        )}

        {/* Composer */}
        <div style={{ display: 'flex', gap: 10, padding: 14, borderTop: '1px solid var(--border-subtle)' }}>
          <input
            value={q} onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send(q)}
            placeholder="Message the copilot…" autoFocus
            style={{
              flex: 1, padding: '10px 12px', borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-default)', fontSize: 'var(--text-md)', outline: 'none',
            }}
          />
          <Button onClick={() => send(q)} disabled={busy || !q.trim()}>{busy ? 'Thinking…' : 'Send'}</Button>
        </div>
      </Card>
    </div>
  );
}
