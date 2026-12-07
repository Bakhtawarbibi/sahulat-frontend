import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Check, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import api, { errMsg } from '../../lib/api';
import { CategoryTag, EmptyState, Field, ICON_NAMES, Modal, PayBadge, ServiceIcon, Skeleton, Spinner, Stars, StatusBadge } from '../../components/ui';
import { STATUS, fmtDate, fmtDateTime, money } from '../../lib/format';

// Small data hook: loads from an admin endpoint and exposes reload.
function useList(url, key, params) {
  const [data, setData] = useState(null);
  const p = JSON.stringify(params || {});
  const load = useCallback(() => api.get(url, { params: JSON.parse(p) }).then((r) => setData(r.data[key])).catch((e) => { toast.error(errMsg(e)); setData([]); }), [url, key, p]);
  useEffect(() => { setData(null); load(); }, [load]);
  return [data, load];
}
const call = async (fn, ok, after) => { try { await fn(); if (ok) toast.success(ok); await after?.(); } catch (e) { toast.error(errMsg(e)); } };
const Table = ({ heads, children }) => (
  <div className="card overflow-x-auto"><table className="w-full min-w-[640px]"><thead className="border-b border-lagoon-100 bg-lagoon-50/60"><tr>{heads.map((h) => <th key={h} className="th">{h}</th>)}</tr></thead><tbody className="divide-y divide-lagoon-100">{children}</tbody></table></div>
);
const Loading = () => <div className="space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-16" />)}</div>;
const Pills = ({ value, onChange, options }) => <div className="mb-5 flex flex-wrap gap-2">{options.map(([v, l]) => <button key={v} onClick={() => onChange(v)} className={`rounded-full px-4 py-2 text-sm font-semibold ${value === v ? 'bg-gradient-to-br from-jade-500 to-lagoon-800 text-white shadow-glow' : 'bg-white text-lagoon-600 shadow-lift'}`}>{l}</button>)}</div>;
const SearchBox = ({ value, onChange, placeholder }) => <div className="relative mb-5 max-w-sm"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lagoon-400" /><input className="input rounded-full pl-10" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} aria-label={placeholder} /></div>;

export function ProvidersTab({ onChange }) {
  const [status, setStatus] = useState('pending');
  const [list, load] = useList('/admin/providers', 'providers', { status });
  const [rej, setRej] = useState(null);
  const [reason, setReason] = useState('');
  const done = async () => { await load(); onChange?.(); };
  return (
    <>
      <Pills value={status} onChange={setStatus} options={[['pending', 'Pending'], ['approved', 'Approved'], ['rejected', 'Rejected'], ['', 'All']]} />
      {!list ? <Loading /> : list.length === 0 ? <EmptyState title="No providers in this list" text="New provider applications will appear under Pending." /> : (
        <div className="grid gap-4 xl:grid-cols-2">
          {list.map((u) => (
            <div key={u._id} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div><h3 className="font-display text-lg font-bold">{u.name}</h3><p className="text-sm text-lagoon-500">{u.provider.title} · {u.provider.experience} yrs · {u.city || 'No city'}</p></div>
                <span className={`chip ${{ pending: 'bg-marigold-100 text-marigold-600', approved: 'bg-jade-100 text-jade-600', rejected: 'bg-red-100 text-red-700' }[u.provider.status]}`}>{u.provider.status}</span>
              </div>
              <p className="mt-2 text-sm text-lagoon-600">{u.email} · {u.phone}</p>
              <div className="mt-3 flex flex-wrap items-center gap-1.5"><CategoryTag category={u.provider.category} />{u.provider.services.map((s) => <span key={s._id} className="chip bg-lagoon-50 text-lagoon-700">{s.name}</span>)}</div>
              {u.provider.bio && <p className="mt-3 rounded-xl bg-lagoon-50 px-3 py-2 text-sm text-lagoon-700">{u.provider.bio}</p>}
              {u.provider.rejectionReason && <p className="mt-2 text-sm text-red-600">Reason: {u.provider.rejectionReason}</p>}
              <div className="mt-4 flex gap-2">
                {u.provider.status !== 'approved' && <button className="btn-primary btn-sm" onClick={() => call(() => api.patch(`/admin/providers/${u._id}/approve`), 'Provider approved', done)}><Check size={14} /> Approve</button>}
                {u.provider.status !== 'rejected' && <button className="btn-danger btn-sm" onClick={() => { setRej(u); setReason(''); }}><X size={14} /> Reject</button>}
              </div>
            </div>
          ))}
        </div>
      )}
      <Modal open={Boolean(rej)} onClose={() => setRej(null)} title={`Reject ${rej?.name}`}>
        <form onSubmit={(e) => { e.preventDefault(); call(() => api.patch(`/admin/providers/${rej._id}/reject`, { reason }), 'Provider rejected', async () => { setRej(null); await done(); }); }} className="space-y-4">
          <Field label="Reason shown to the provider"><textarea className="input" rows={3} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. We could not verify your experience" /></Field>
          <button className="btn-danger w-full">Reject application</button>
        </form>
      </Modal>
    </>
  );
}

export function UsersTab() {
  const [role, setRole] = useState('');
  const [q, setQ] = useState('');
  const [dq, setDq] = useState('');
  useEffect(() => { const t = setTimeout(() => setDq(q), 300); return () => clearTimeout(t); }, [q]);
  const [list, load] = useList('/admin/users', 'users', { role, q: dq });
  return (
    <>
      <Pills value={role} onChange={setRole} options={[['', 'Everyone'], ['customer', 'Customers'], ['provider', 'Providers'], ['admin', 'Admins']]} />
      <SearchBox value={q} onChange={setQ} placeholder="Search name or email" />
      {!list ? <Loading /> : list.length === 0 ? <EmptyState title="No users found" /> : (
        <Table heads={['Name', 'Email', 'Role', 'City', 'Joined', 'Status', '']}>
          {list.map((u) => (
            <tr key={u._id}><td className="td font-semibold">{u.name}</td><td className="td text-lagoon-600">{u.email}</td><td className="td capitalize">{u.role}</td><td className="td">{u.city || '–'}</td><td className="td">{fmtDate(u.createdAt)}</td>
              <td className="td"><span className={`chip ${u.isActive ? 'bg-jade-100 text-jade-600' : 'bg-red-100 text-red-700'}`}>{u.isActive ? 'Active' : 'Disabled'}</span></td>
              <td className="td text-right">{u.role !== 'admin' && <button className={u.isActive ? 'btn-danger btn-sm' : 'btn-soft btn-sm'} onClick={() => call(() => api.patch(`/admin/users/${u._id}/toggle`), u.isActive ? 'Account disabled' : 'Account enabled', load)}>{u.isActive ? 'Disable' : 'Enable'}</button>}</td></tr>
          ))}
        </Table>
      )}
    </>
  );
}

const blank = { name: '', category: 'home', description: '', icon: 'Wrench', basePrice: 1000, duration: '60 min', features: '', isActive: true };
export function ServicesTab() {
  const [list, load] = useList('/admin/services', 'services');
  const [edit, setEdit] = useState(null);
  const [f, setF] = useState(blank);
  const [busy, setBusy] = useState(false);
  const open = (s) => { setEdit(s || {}); setF(s ? { ...s, features: (s.features || []).join(', ') } : blank); };
  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    const body = { name: f.name, category: f.category, description: f.description, icon: f.icon, basePrice: Number(f.basePrice), duration: f.duration, isActive: f.isActive, features: f.features.split(',').map((x) => x.trim()).filter(Boolean) };
    await call(() => (edit._id ? api.put(`/admin/services/${edit._id}`, body) : api.post('/admin/services', body)), 'Service saved', async () => { setEdit(null); await load(); });
    setBusy(false);
  };
  const remove = (s) => window.confirm(`Delete ${s.name}?`) && call(async () => { const r = await api.delete(`/admin/services/${s._id}`); toast(r.data.message); }, null, load);
  return (
    <>
      <button className="btn-primary mb-5" onClick={() => open()}><Plus size={16} /> Add service</button>
      {!list ? <Loading /> : (
        <Table heads={['Service', 'Category', 'Price', 'Duration', 'Status', '']}>
          {list.map((s) => (
            <tr key={s._id}><td className="td"><div className="flex items-center gap-3"><ServiceIcon name={s.icon} category={s.category} size={16} box="h-9 w-9" /><b>{s.name}</b></div></td><td className="td"><CategoryTag category={s.category} /></td><td className="td font-semibold">{money(s.basePrice)}</td><td className="td">{s.duration}</td>
              <td className="td"><span className={`chip ${s.isActive ? 'bg-jade-100 text-jade-600' : 'bg-slate-200 text-slate-600'}`}>{s.isActive ? 'Live' : 'Hidden'}</span></td>
              <td className="td"><div className="flex justify-end gap-2"><button className="btn-soft btn-sm" onClick={() => open(s)}><Pencil size={13} /> Edit</button><button className="btn-danger btn-sm" onClick={() => remove(s)} aria-label={`Delete ${s.name}`}><Trash2 size={13} /></button></div></td></tr>
          ))}
        </Table>
      )}
      <Modal open={Boolean(edit)} onClose={() => setEdit(null)} title={edit?._id ? 'Edit service' : 'Add service'} wide>
        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name"><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required /></Field>
            <Field label="Category"><select className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}><option value="home">Home</option><option value="health">Health</option></select></Field>
            <Field label="Starting price (Rs)"><input type="number" min="0" className="input" value={f.basePrice} onChange={(e) => setF({ ...f, basePrice: e.target.value })} required /></Field>
            <Field label="Typical duration"><input className="input" value={f.duration} onChange={(e) => setF({ ...f, duration: e.target.value })} /></Field>
            <Field label="Icon"><select className="input" value={f.icon} onChange={(e) => setF({ ...f, icon: e.target.value })}>{ICON_NAMES.map((n) => <option key={n}>{n}</option>)}</select></Field>
            <label className="flex items-center gap-3 self-end pb-2.5 text-sm font-semibold"><input type="checkbox" className="h-5 w-5 accent-lagoon-800" checked={f.isActive} onChange={(e) => setF({ ...f, isActive: e.target.checked })} /> Visible to customers</label>
          </div>
          <Field label="Description"><textarea className="input" rows={3} minLength={10} maxLength={1000} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} required /></Field>
          <Field label="What is included" hint="Separate with commas"><input className="input" value={f.features} onChange={(e) => setF({ ...f, features: e.target.value })} /></Field>
          <button className="btn-primary w-full" disabled={busy}>{busy && <Spinner />} Save service</button>
        </form>
      </Modal>
    </>
  );
}

export function BookingsTab() {
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [dq, setDq] = useState('');
  useEffect(() => { const t = setTimeout(() => setDq(q), 300); return () => clearTimeout(t); }, [q]);
  const [list, load] = useList('/admin/bookings', 'bookings', { status, q: dq });
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <select className="input w-52 rounded-full" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status"><option value="">All statuses</option>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
        <div className="relative max-w-xs flex-1"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lagoon-400" /><input className="input rounded-full pl-10" placeholder="Booking code" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search booking code" /></div>
      </div>
      {!list ? <Loading /> : list.length === 0 ? <EmptyState title="No bookings found" /> : (
        <Table heads={['Code', 'Service', 'Customer', 'Provider', 'Scheduled', 'Amount', 'Status']}>
          {list.map((b) => (
            <tr key={b._id}><td className="td font-semibold">{b.code}</td><td className="td">{b.service?.name}</td><td className="td">{b.customer?.name}</td><td className="td">{b.provider?.name}</td><td className="td whitespace-nowrap">{fmtDateTime(b.scheduledAt)}</td><td className="td font-semibold">{money(b.price)}</td>
              <td className="td"><select className="input py-1.5 text-xs" value={b.status} aria-label={`Status of ${b.code}`} onChange={(e) => call(() => api.patch(`/admin/bookings/${b._id}/status`, { status: e.target.value }), 'Status updated', load)}>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></td></tr>
          ))}
        </Table>
      )}
    </>
  );
}

export function PaymentsTab() {
  const [list, load] = useList('/admin/bookings', 'bookings');
  if (!list) return <Loading />;
  const sum = (fn) => list.filter(fn).reduce((a, b) => a + b.price, 0);
  const comm = list.filter((b) => b.status === 'completed').reduce((a, b) => a + b.commissionAmount, 0);
  const cards = [['Collected', money(sum((b) => b.paymentStatus === 'paid'))], ['Awaiting payment', money(sum((b) => b.paymentStatus === 'unpaid' && !['cancelled', 'rejected'].includes(b.status)))], ['Refunds due', money(sum((b) => b.paymentStatus === 'refund_pending'))], ['Commission (completed)', money(comm)]];
  return (
    <>
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([l, v]) => <div key={l} className="card p-5"><p className="text-sm text-lagoon-500">{l}</p><p className="font-display text-2xl font-extrabold">{v}</p></div>)}</div>
      {list.length === 0 ? <EmptyState title="No payments yet" /> : (
        <Table heads={['Booking', 'Method', 'Amount', 'Commission', 'Provider gets', 'Payment']}>
          {list.map((b) => (
            <tr key={b._id}><td className="td"><b>{b.code}</b><div className="text-xs text-lagoon-400">{b.service?.name}</div></td><td className="td">{b.paymentMethod === 'cod' ? 'Cash' : 'Online'}</td><td className="td font-semibold">{money(b.price)}</td><td className="td">{money(b.commissionAmount)} <span className="text-xs text-lagoon-400">({b.commissionRate}%)</span></td><td className="td">{money(b.providerEarning)}</td>
              <td className="td"><div className="flex items-center gap-2"><PayBadge status={b.paymentStatus} /><select className="input w-32 py-1 text-xs" value={b.paymentStatus} aria-label={`Payment status of ${b.code}`} onChange={(e) => call(() => api.patch(`/admin/bookings/${b._id}/payment`, { paymentStatus: e.target.value }), 'Payment updated', load)}>{['unpaid', 'paid', 'refund_pending', 'refunded'].map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}</select></div></td></tr>
          ))}
        </Table>
      )}
    </>
  );
}

export function ReviewsTab({ onChange }) {
  const [list, load] = useList('/admin/reviews', 'reviews');
  if (!list) return <Loading />;
  if (!list.length) return <EmptyState title="No reviews yet" text="Customer reviews appear here after completed bookings." />;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {list.map((r) => (
        <div key={r._id} className={`card p-5 ${r.isHidden ? 'opacity-60' : ''}`}>
          <div className="flex items-start justify-between gap-3"><div><b>{r.customer?.name}</b> <span className="text-sm text-lagoon-500">on {r.provider?.name} · {r.service?.name}</span><div className="mt-1 flex items-center gap-2"><Stars value={r.rating} /><span className="text-xs text-lagoon-400">{fmtDate(r.createdAt)}</span></div></div>{r.isHidden && <span className="chip bg-slate-200 text-slate-600">Hidden</span>}</div>
          {r.comment && <p className="mt-3 text-sm text-lagoon-700">{r.comment}</p>}
          <button className="btn-outline btn-sm mt-4" onClick={() => call(() => api.patch(`/admin/reviews/${r._id}/toggle`), r.isHidden ? 'Review is visible again' : 'Review hidden', async () => { await load(); onChange?.(); })}>{r.isHidden ? 'Show review' : 'Hide review'}</button>
        </div>
      ))}
    </div>
  );
}

export function ComplaintsTab({ onChange }) {
  const [status, setStatus] = useState('open');
  const [list, load] = useList('/admin/complaints', 'complaints', { status });
  const [resp, setResp] = useState({});
  const update = (c, s) => call(() => api.patch(`/admin/complaints/${c._id}`, { status: s, adminResponse: resp[c._id] ?? c.adminResponse ?? '' }), 'Complaint updated', async () => { await load(); onChange?.(); });
  return (
    <>
      <Pills value={status} onChange={setStatus} options={[['open', 'Open'], ['resolved', 'Resolved'], ['dismissed', 'Dismissed'], ['', 'All']]} />
      {!list ? <Loading /> : list.length === 0 ? <EmptyState title="No complaints here" text="Reports from customers and providers appear in this list." /> : (
        <div className="space-y-4">
          {list.map((c) => (
            <div key={c._id} className="card p-5">
              <div className="flex flex-wrap items-center gap-2"><h3 className="font-display text-lg font-bold">{c.subject}</h3><span className={`chip ${{ open: 'bg-marigold-100 text-marigold-600', resolved: 'bg-jade-100 text-jade-600', dismissed: 'bg-slate-200 text-slate-600' }[c.status]}`}>{c.status}</span>{c.booking && <span className="chip bg-lagoon-50 text-lagoon-700">{c.booking.code}</span>}</div>
              <p className="mt-1 text-sm text-lagoon-500">{c.user?.name} ({c.user?.role}) · {fmtDateTime(c.createdAt)}</p>
              <p className="mt-3 text-sm text-lagoon-700">{c.message}</p>
              <textarea className="input mt-4" rows={2} placeholder="Reply to the user" defaultValue={c.adminResponse} onChange={(e) => setResp({ ...resp, [c._id]: e.target.value })} aria-label="Admin response" />
              <div className="mt-3 flex gap-2"><button className="btn-primary btn-sm" onClick={() => update(c, 'resolved')}>Resolve</button><button className="btn-outline btn-sm" onClick={() => update(c, 'dismissed')}>Dismiss</button>{c.status !== 'open' && <button className="btn-soft btn-sm" onClick={() => update(c, 'open')}>Reopen</button>}</div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

export function SettingsTab() {
  const [rate, setRate] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.get('/admin/settings').then((r) => setRate(r.data.settings.commissionRate)).catch((e) => toast.error(errMsg(e))); }, []);
  const save = async (e) => { e.preventDefault(); setBusy(true); await call(() => api.put('/admin/settings', { commissionRate: Number(rate) }), 'Commission updated'); setBusy(false); };
  return (
    <form onSubmit={save} className="card max-w-lg space-y-4 p-6">
      <h3 className="text-lg font-bold">Platform commission</h3>
      <p className="text-sm text-lagoon-500">The share Sahulat keeps from each booking. A change applies to new bookings only; existing bookings keep the rate they were made with.</p>
      <Field label="Commission rate (%)"><input type="number" min="0" max="60" step="0.5" className="input" value={rate} onChange={(e) => setRate(e.target.value)} required /></Field>
      <button className="btn-primary" disabled={busy}>{busy && <Spinner />} Save commission</button>
    </form>
  );
}
