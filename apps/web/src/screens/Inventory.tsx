/**
 * Inventory — warehouses + products with per-warehouse stock. Admins create warehouses
 * and products (with an icon) and set per-warehouse quantities inline; everyone else
 * reads. Totals + live availability come from /inventory; the per-warehouse breakdown
 * and product catalog from /products + /warehouses.
 */
import { useState } from 'react';
import { useApi } from '../lib/useApi';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../auth/AuthContext';
import { Card, Button, Field, Select, MiniButton, SectionTitle, StatCard } from '../components/ui';
import { Icon } from '../components/Icon';
import { IconPicker } from '../components/IconPicker';
import { ASSET_CATEGORIES } from '@flowchestra/shared';

interface WarehouseQty { warehouseId: string; warehouseName: string; qty: number; reserved: number; free: number }
interface Product {
  assetTypeId: string; name: string; category: string; unit: string; icon: string | null;
  total: number; reserved: number; available: number; byWarehouse: WarehouseQty[];
}
interface Warehouse { id: string; name: string; city: string | null }

const head: React.CSSProperties = {
  fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)',
  color: 'var(--text-muted)', fontWeight: 600,
};

export function Inventory() {
  const { role } = useAuth();
  const canManage = role === 'owner' || role === 'admin';
  const products = useApi<{ products: Product[] }>('/products');
  const warehouses = useApi<Warehouse[]>('/warehouses');
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const flash = (kind: 'ok' | 'err', text: string) => { setMsg({ kind, text }); setTimeout(() => setMsg(null), 3000); };
  const reload = () => { products.reload(); warehouses.reload(); };

  // New-warehouse form
  const [whName, setWhName] = useState('');
  const [whCity, setWhCity] = useState('');
  const [whOpen, setWhOpen] = useState(false);

  // New-product form
  const [pName, setPName] = useState('');
  const [pCat, setPCat] = useState<string>('seating');
  const [pIcon, setPIcon] = useState('chair');
  const [pOpen, setPOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  // Transfer-stock modal
  const [transfer, setTransfer] = useState<Product | null>(null);
  const [tFrom, setTFrom] = useState('');
  const [tTo, setTTo] = useState('');
  const [tQty, setTQty] = useState('');

  const whs = warehouses.data ?? [];
  const rows = products.data?.products ?? [];

  const addWarehouse = async () => {
    if (!whName.trim()) return;
    setBusy(true);
    try { await api('/warehouses', { method: 'POST', body: JSON.stringify({ name: whName, city: whCity || undefined }) }); setWhName(''); setWhCity(''); setWhOpen(false); flash('ok', 'Warehouse added'); reload(); }
    catch (e) { flash('err', e instanceof ApiError ? e.message : 'Failed'); } finally { setBusy(false); }
  };
  const addProduct = async () => {
    if (!pName.trim()) return;
    setBusy(true);
    try { await api('/products', { method: 'POST', body: JSON.stringify({ name: pName, category: pCat, icon: pIcon }) }); setPName(''); setPOpen(false); flash('ok', 'Product added'); reload(); }
    catch (e) { flash('err', e instanceof ApiError ? e.message : 'Failed'); } finally { setBusy(false); }
  };
  const setStock = async (productId: string, warehouseId: string, qty: number) => {
    try { await api(`/products/${productId}/stock`, { method: 'PUT', body: JSON.stringify({ warehouseId, qty: Math.max(0, qty) }) }); products.reload(); }
    catch (e) { flash('err', e instanceof ApiError ? e.message : 'Failed'); }
  };
  const removeProduct = async (p: Product) => {
    try { await api(`/products/${p.assetTypeId}`, { method: 'DELETE' }); flash('ok', `${p.name} removed`); reload(); }
    catch (e) { flash('err', e instanceof ApiError ? e.message : 'Failed'); }
  };
  const openTransfer = (p: Product) => { setTransfer(p); setTFrom(p.byWarehouse[0]?.warehouseId ?? ''); setTTo(whs.find((w) => w.id !== p.byWarehouse[0]?.warehouseId)?.id ?? ''); setTQty(''); };
  const doTransfer = async () => {
    if (!transfer) return; setBusy(true);
    try {
      await api(`/products/${transfer.assetTypeId}/transfer`, { method: 'POST', body: JSON.stringify({ fromWarehouseId: tFrom, toWarehouseId: tTo, qty: Number(tQty) || 0 }) });
      flash('ok', `Moved ${tQty} ${transfer.name}`); setTransfer(null); reload();
    } catch (e) { flash('err', e instanceof ApiError ? e.message : 'Failed'); } finally { setBusy(false); }
  };

  const qtyFor = (p: Product, whId: string) => p.byWarehouse.find((w) => w.warehouseId === whId)?.qty ?? 0;
  const whCell = (p: Product, whId: string) => p.byWarehouse.find((w) => w.warehouseId === whId);
  // Product | one column per warehouse | Total | Free | Actions
  const gridCols = `minmax(170px,1.3fr) ${whs.map(() => 'minmax(96px,1fr)').join(' ')} 64px 64px 84px`;

  return (
    <div style={{ maxWidth: 'var(--content-max)', display: 'flex', flexDirection: 'column', gap: 20 }}>
      {msg && (
        <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, padding: '8px 12px', borderRadius: 'var(--radius-sm)',
          color: msg.kind === 'ok' ? 'var(--status-available)' : 'var(--status-conflict)',
          background: msg.kind === 'ok' ? 'var(--status-available-soft)' : 'var(--status-conflict-soft)' }}>{msg.text}</div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 14 }}>
        <StatCard label="Products" value={rows.length} />
        <StatCard label="Warehouses" value={whs.length} />
        <StatCard label="Total items" value={rows.reduce((s, p) => s + p.total, 0)} accent="var(--status-reserved)" />
      </div>

      {/* Warehouses */}
      <Card style={{ padding: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <SectionTitle>Warehouses</SectionTitle>
          {canManage && <MiniButton onClick={() => setWhOpen((o) => !o)}>{whOpen ? 'Cancel' : '+ Add warehouse'}</MiniButton>}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
          {whs.map((w) => (
            <span key={w.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 12px', borderRadius: 'var(--radius-pill)', background: 'var(--surface-sunken)', fontSize: 'var(--text-sm)' }}>
              <Icon name="warehouse" size={15} /> <span style={{ fontWeight: 600, color: 'var(--text-strong)' }}>{w.name}</span>
              {w.city && <span style={{ color: 'var(--text-muted)' }}>· {w.city}</span>}
            </span>
          ))}
          {whs.length === 0 && <span style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>No warehouses yet.</span>}
        </div>
        {whOpen && canManage && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 10, alignItems: 'end', marginTop: 14 }}>
            <Field label="Name" value={whName} onChange={setWhName} placeholder="Magazina Tirane" />
            <Field label="City (optional)" value={whCity} onChange={setWhCity} placeholder="Tirana" />
            <Button onClick={addWarehouse} disabled={busy || !whName.trim()}>Add</Button>
          </div>
        )}
      </Card>

      {/* Products + per-warehouse stock */}
      <Card style={{ overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)' }}>
          <SectionTitle>Products</SectionTitle>
          {canManage && <MiniButton onClick={() => setPOpen((o) => !o)}>{pOpen ? 'Cancel' : '+ Add product'}</MiniButton>}
        </div>

        {pOpen && canManage && (
          <div style={{ padding: 18, borderBottom: '1px solid var(--border-subtle)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, alignItems: 'start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Field label="Product name" value={pName} onChange={setPName} placeholder="Chairs" autoFocus />
              <Select label="Category" value={pCat} onChange={setPCat} options={ASSET_CATEGORIES.map((c) => [c, c])} />
              <div><Button onClick={addProduct} disabled={busy || !pName.trim()}>Add product</Button></div>
            </div>
            <div>
              <div style={{ ...head, marginBottom: 6 }}>Icon <Icon name={pIcon} size={16} /></div>
              <IconPicker value={pIcon} onChange={setPIcon} />
            </div>
          </div>
        )}

        {/* Column headers */}
        <div style={{ display: 'grid', gridTemplateColumns: gridCols, gap: 12, padding: '10px 18px', background: 'var(--surface-sunken)', borderBottom: '1px solid var(--border-subtle)' }}>
          <span style={head}>Product</span>
          {whs.map((w) => <span key={w.id} style={{ ...head, textAlign: 'right' }}>{w.name}</span>)}
          <span style={{ ...head, textAlign: 'right' }}>Total</span>
          <span style={{ ...head, textAlign: 'right' }}>Free</span>
          <span style={{ ...head, textAlign: 'right' }}>{canManage ? 'Manage' : ''}</span>
        </div>

        {products.loading && <div style={{ padding: 18, color: 'var(--text-muted)' }}>Loading…</div>}
        {rows.map((p, i) => (
          <div key={p.assetTypeId} style={{ display: 'grid', gridTemplateColumns: gridCols, gap: 12, alignItems: 'center', padding: '10px 18px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <Icon name={p.icon} size={18} />
              <span>
                <span style={{ fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--text-strong)' }}>{p.name}</span>
                <span style={{ fontSize: 'var(--text-2xs)', color: 'var(--text-muted)', marginLeft: 8, textTransform: 'capitalize' }}>{p.category}</span>
              </span>
            </span>
            {whs.map((w) => {
              const cell = whCell(p, w.id);
              const free = cell?.free ?? qtyFor(p, w.id);
              const reserved = cell?.reserved ?? 0;
              return (
                <span key={w.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
                  {canManage ? (
                    <input type="number" min={0} defaultValue={qtyFor(p, w.id)}
                      onBlur={(e) => { const v = parseInt(e.target.value || '0', 10); if (v !== qtyFor(p, w.id)) setStock(p.assetTypeId, w.id, v); }}
                      style={{ width: 64, textAlign: 'right', padding: '5px 8px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-default)', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', outline: 'none' }} />
                  ) : (
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--text-body)' }}>{qtyFor(p, w.id)}</span>
                  )}
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: free > 0 ? 'var(--status-available)' : 'var(--text-faint)' }}>
                    {free} free{reserved > 0 ? ` · ${reserved} held` : ''}
                  </span>
                </span>
              );
            })}
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-strong)', textAlign: 'right' }}>{p.total}</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', fontWeight: 600, color: p.available > 0 ? 'var(--status-available)' : 'var(--status-conflict)', textAlign: 'right' }}>{p.available}</span>
            <span style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 6 }}>
              {canManage && whs.length >= 2 && <MiniButton onClick={() => openTransfer(p)} title="Transfer between warehouses">⇄</MiniButton>}
              {canManage && <MiniButton tone="danger" onClick={() => removeProduct(p)} title="Remove product">×</MiniButton>}
            </span>
          </div>
        ))}
        {!products.loading && rows.length === 0 && (
          <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>
            No products yet.{canManage ? ' Add your first product above.' : ''}
          </div>
        )}
      </Card>

      {/* Transfer stock between warehouses */}
      {transfer && (() => {
        const fromCell = transfer.byWarehouse.find((w) => w.warehouseId === tFrom);
        const maxFree = fromCell?.free ?? 0;
        return (
          <div onClick={() => setTransfer(null)} style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(17,17,17,0.45)', display: 'grid', placeItems: 'center', padding: 24 }}>
            <div onClick={(e) => e.stopPropagation()} style={{ width: 440, background: 'var(--surface-card)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-popover)', padding: 22 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-lg)', color: 'var(--text-strong)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Icon name={transfer.icon} size={18} /> Move {transfer.name}
              </div>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', margin: '6px 0 16px' }}>Transfer stock between warehouses. Only free (un-reserved) stock can move.</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <Select label="From" value={tFrom} onChange={setTFrom} options={transfer.byWarehouse.map((w) => [w.warehouseId, `${w.warehouseName} (${w.free} free)`] as [string, string])} />
                <Select label="To" value={tTo} onChange={setTTo} options={whs.filter((w) => w.id !== tFrom).map((w) => [w.id, w.name] as [string, string])} />
                <div style={{ gridColumn: '1 / -1' }}>
                  <Field label={`Quantity (max ${maxFree})`} type="number" value={tQty} onChange={setTQty} placeholder="e.g. 50" />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
                <MiniButton onClick={() => setTransfer(null)}>Cancel</MiniButton>
                <Button onClick={doTransfer} disabled={busy || !tFrom || !tTo || !tQty || Number(tQty) <= 0 || Number(tQty) > maxFree}>Transfer</Button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
