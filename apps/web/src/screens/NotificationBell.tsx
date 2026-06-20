/**
 * Notification bell + live toasts for the console topbar. Loads the tenant's
 * notification feed from GET /notifications, keeps it fresh over the realtime socket
 * (notification.created, scoped to the tenant room), shows an unread badge, and pops a
 * transient toast for each new notification. Works identically in the web app, the
 * Electron desktop shell and the mobile WebView (all render this same React app).
 */
import { useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { REALTIME_EVENTS } from '@flowchestra/shared';
import { api } from '../lib/api';

export interface Notification {
  id: string;
  kind: string;
  title: string;
  body: string | null;
  read: boolean;
  createdAt: string;
}

// A soft status color per notification kind, drawn from the fixed status vocabulary.
const KIND_COLOR: Record<string, string> = {
  conflict: 'var(--status-conflict)',
  reserved: 'var(--status-reserved)',
  workflow: 'var(--status-pending)',
  info: 'var(--text-muted)',
};
const kindColor = (k: string) => KIND_COLOR[k] ?? 'var(--text-muted)';

function timeAgo(iso: string): string {
  const s = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export function NotificationBell({ socket, tenantId }: { socket: Socket | null; tenantId?: string }) {
  const [items, setItems] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);
  const [toasts, setToasts] = useState<Notification[]>([]);
  // Count of notifications arrived since the feed was last opened.
  const [unseen, setUnseen] = useState(0);

  // Load the persisted feed on mount and whenever the active tenant changes.
  useEffect(() => {
    let alive = true;
    setItems([]);
    setUnseen(0);
    api<Notification[]>('/notifications')
      .then((rows) => {
        if (!alive) return;
        setItems(rows);
        setUnseen(rows.filter((r) => !r.read).length);
      })
      .catch(() => {/* feed is best-effort; ignore transient errors */});
    return () => { alive = false; };
  }, [tenantId]);

  // Live notifications over the tenant socket room → prepend to the feed + toast.
  useEffect(() => {
    if (!socket) return;
    const onNew = (n: Notification) => {
      setItems((prev) => (prev.some((p) => p.id === n.id) ? prev : [n, ...prev].slice(0, 50)));
      setUnseen((u) => u + 1);
      setToasts((prev) => [...prev, n]);
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== n.id)), 5200);
    };
    socket.on(REALTIME_EVENTS.notification, onNew);
    return () => { socket.off(REALTIME_EVENTS.notification, onNew); };
  }, [socket]);

  const toggle = () => {
    setOpen((o) => {
      if (!o) setUnseen(0); // opening the feed clears the badge
      return !o;
    });
  };

  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={toggle}
        aria-label="Notifications"
        style={{
          position: 'relative', width: 34, height: 34, display: 'grid', placeItems: 'center',
          borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)',
          background: open ? 'var(--surface-sunken)' : 'transparent', cursor: 'pointer', color: 'var(--text-muted)',
        }}
      >
        <BellIcon />
        {unseen > 0 && (
          <span style={{
            position: 'absolute', top: -5, right: -5, minWidth: 16, height: 16, padding: '0 4px',
            borderRadius: 999, background: 'var(--tenant-accent)', color: '#fff', fontFamily: 'var(--font-mono)',
            fontSize: 10, fontWeight: 700, display: 'grid', placeItems: 'center', lineHeight: 1,
          }}>
            {unseen > 9 ? '9+' : unseen}
          </span>
        )}
      </button>

      {open && (
        <>
          <div onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 60 }} />
          <div style={{
            position: 'absolute', right: 0, top: 44, zIndex: 70, width: 340, maxHeight: 440, overflowY: 'auto',
            background: 'var(--surface-card)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-popover)',
            border: '1px solid var(--border-subtle)',
          }}>
            <div style={{
              padding: '11px 14px', borderBottom: '1px solid var(--border-subtle)',
              fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)',
              color: 'var(--text-muted)', fontWeight: 600,
            }}>
              Notifications
            </div>
            {items.length === 0 ? (
              <div style={{ padding: '24px 14px', textAlign: 'center', color: 'var(--text-faint)', fontSize: 'var(--text-sm)' }}>
                You're all caught up.
              </div>
            ) : (
              items.map((n) => (
                <div key={n.id} style={{ display: 'flex', gap: 10, padding: '11px 14px', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ width: 8, height: 8, borderRadius: 999, background: kindColor(n.kind), marginTop: 6, flex: 'none' }} />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-strong)' }}>{n.title}</div>
                    {n.body && <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 2 }}>{n.body}</div>}
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-faint)', marginTop: 4 }}>{timeAgo(n.createdAt)}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}

      {/* Live toast stack — fixed to the viewport so it floats above the console. */}
      <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 90, display: 'flex', flexDirection: 'column', gap: 8, pointerEvents: 'none' }}>
        {toasts.map((t) => (
          <div key={t.id} style={{
            width: 300, display: 'flex', gap: 10, padding: '12px 14px', background: 'var(--surface-card)',
            borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-popover)', border: '1px solid var(--border-subtle)',
          }}>
            <span style={{ width: 8, height: 8, borderRadius: 999, background: kindColor(t.kind), marginTop: 6, flex: 'none' }} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-strong)' }}>{t.title}</div>
              {t.body && <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 2 }}>{t.body}</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BellIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}
