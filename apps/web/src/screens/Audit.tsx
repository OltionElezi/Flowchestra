/**
 * Audit log — the append-only record of every change (/audit, owner/admin only).
 * Mirrors ui_kits/backstage/AuditLogScreen.jsx.
 */
import { useApi } from '../lib/useApi';
import { Card, Avatar, Badge } from '../components/ui';

interface Entry {
  id: string; actorId: string | null; actorName: string | null; actorEmail: string | null;
  action: string; entity: string; entityId: string | null; before: unknown; after: unknown; at: string;
}

const ENTITY_TONE: Record<string, 'blue' | 'green' | 'orange' | 'neutral'> = {
  event: 'blue', reservation: 'green', quote: 'blue', asset: 'orange', tenant: 'neutral', membership: 'neutral',
};

function describe(e: Entry): string {
  const verb = e.action.split('.')[1] ?? e.action;
  const map: Record<string, string> = {
    transition: 'changed status of', create: 'created', update: 'updated', reserve: 'reserved assets for',
  };
  return `${map[verb] ?? verb} ${e.entity}`;
}

export function Audit() {
  const { data, loading, error } = useApi<Entry[]>('/audit');

  if (error) {
    const forbidden = /role|insufficient|workspace/i.test(error);
    return (
      <div style={{ color: 'var(--text-muted)', maxWidth: 560 }}>
        {forbidden
          ? 'The audit log is available to owners and admins. Switch to the Pyramid workspace (you are owner there) to view it.'
          : error}
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 980 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>
        🛡 Append-only · every entry is immutable and exportable for compliance
      </div>
      <Card style={{ overflow: 'hidden' }}>
        {loading && <div style={{ padding: 18, color: 'var(--text-muted)' }}>Loading…</div>}
        {(data ?? []).map((e, i) => {
          const who = e.actorName ?? e.actorEmail ?? (e.actorId ? 'Unknown user' : 'System');
          return (
          <div key={e.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '13px 18px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
            {e.actorId ? <Avatar name={who} size={30} /> : (
              <span style={{ width: 30, height: 30, borderRadius: 999, background: 'var(--concrete-900)', color: '#fff', display: 'grid', placeItems: 'center', flex: 'none' }}>⚡</span>
            )}
            <div style={{ flex: 1, minWidth: 0, fontSize: 'var(--text-md)', color: 'var(--text-body)', lineHeight: 1.4 }}>
              <strong style={{ color: 'var(--text-strong)' }}>{who}</strong> {describe(e)}
              {e.actorName && e.actorEmail && <span style={{ color: 'var(--text-faint)', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)' }}> · {e.actorEmail}</span>}
            </div>
            <Badge tone={ENTITY_TONE[e.entity] ?? 'neutral'}>{e.entity}</Badge>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-faint)', whiteSpace: 'nowrap', width: 130, textAlign: 'right' }}>
              {new Date(e.at).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          );
        })}
        {!loading && (data ?? []).length === 0 && <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}>No audit entries yet.</div>}
      </Card>
    </div>
  );
}
