import type { Db } from '../db/client.js';
import { schema } from '../db/client.js';

/** Append an audit_log row. Append-only (UPDATE/DELETE revoked from the app role). */
export async function audit(
  tx: Db,
  params: {
    tenantId: string;
    actorId: string;
    action: string;
    entity: string;
    entityId?: string;
    before?: unknown;
    after?: unknown;
  },
): Promise<void> {
  await tx.insert(schema.auditLog).values({
    tenantId: params.tenantId,
    actorId: params.actorId,
    action: params.action,
    entity: params.entity,
    entityId: params.entityId,
    before: params.before ?? null,
    after: params.after ?? null,
  });
}
