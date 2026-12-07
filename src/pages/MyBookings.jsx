import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CalendarClock, ChevronDown, CreditCard, Flag, MapPin, Star } from 'lucide-react';
import api, { errMsg } from '../lib/api';
import useLive from '../hooks/useLive';
import { EmptyState, Field, Modal, PayBadge, ServiceIcon, Skeleton, Spinner, StarInput, StatusBadge } from '../components/ui';
import { FLOW, STATUS, fmtDateTime, money } from '../lib/format';

export function Timeline({ booking }) {
  const hist = Object.fromEntries((booking.statusHistory || []).map((h) => [h.status, h.at]));
  const closed = ['cancelled', 'rejected'].includes(booking.status);
  const reached = FLOW.indexOf(booking.status);
  return (
    <div>
      <ol className="flex items-start justify-between gap-1">
        {FLOW.map((s, i) => {
          const done = !closed && i <= reached;
          return (
            <li key={s} className="flex flex-1 flex-col items-center text-center">
              <div className="flex w-full items-center">
                <span className={`h-0.5 flex-1 ${i === 0 ? 'opacity-0' : done ? 'bg-lagoon-700' : 'bg-lagoon-100'}`} />
                <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${done ? 'border-lagoon-700 bg-lagoon-700' : 'border-lagoon-200 bg-white'} ${i === reached && !closed && s !== 'completed' ? 'ring-4 ring-marigold-300' : ''}`} />
                <span className={`h-0.5 flex-1 ${i === FLOW.length - 1 ? 'opacity-0' : !closed && i < reached ? 'bg-lagoon-700' : 'bg-lagoon-100'}`} />
              </div>
              <span className={`mt-2 text-[11px] font-semibold leading-tight ${done ? 'text-lagoon-800' : 'text-lagoon-300'}`}>{STATUS[s].label}</span>
              {hist[s] && done && <span className="text-[10px] text-lagoon-400">{fmtDateTime(hist[s])}</span>}
            </li>
          );
        })}
      </ol>
      {closed && <p className="mt-3 rounded-xl bg-slate-100 px-3 py-2 text-sm text-slate-600">This booking was {booking.status === 'rejected' ? 'declined by the provider' : 'cancelled'}{booking.paymentStatus === 'refund_pending' ? '. Your refund is being processed.' : '.'}</p>}
    </div>
  );
}

export default function MyBookings() {
  const [params, setParams] = useSearchParams();
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('active');
  const [open, setOpen] = useState(null);
  const [review, setReview] = useState(null);
  const [report, setReport] = useState(null);
  const [form, setForm] = useState({ rating: 5, comment: '', subject: '', message: '' });
  const [busy, setBusy] = useState('');

  const load = useCallback(() => api.get('/bookings').then((r) => { setBookings(r.data.bookings); setError(''); }).catch((e) => setError(errMsg(e))), []);
  useEffect(() => { load(); }, [load]);
  useLive(load);

  useEffect(() => {
    const sid = params.get('session_id');
    if (sid) {
      api.get('/payments/verify', { params: { session_id: sid } })
        .then((r) => (r.data.paid ? toast.success('Payment received. Thank you') : toast.error('Payment was not completed')))
        .catch((e) => toast.error(errMsg(e))).finally(() => { setParams({}, { replace: true }); load(); });
    } else if (params.get('payment') === 'cancelled') { toast('Payment cancelled. You can pay from your bookings any time'); setParams({}, { replace: true }); }
  }, []); // eslint-disable-line

  const act = async (key, fn, ok) => { setBusy(key); try { await fn(); toast.success(ok); await load(); } catch (e) { toast.error(errMsg(e)); } finally { setBusy(''); } };
  const cancel = (b) => window.confirm('Cancel this booking?') && act(b._id, () => api.patch(`/bookings/${b._id}/status`, { status: 'cancelled' }), 'Booking cancelled');
  const payNow = (b) => act(`pay${b._id}`, async () => { const { data } = await api.post(`/payments/checkout/${b._id}`); window.location.href = data.url; }, 'Redirecting to payment');
  const submitReview = (e) => { e.preventDefault(); act('rv', async () => { await api.post('/reviews', { booking: review._id, rating: form.rating, comment: form.comment }); setReview(null); }, 'Thanks for your review'); };
  const submitReport = (e) => { e.preventDefault(); act('rp', async () => { await api.post('/complaints', { booking: report._id, subject: form.subject, message: form.message }); setReport(null); }, 'Report sent to our team'); };

  const list = (bookings || []).filter((b) => (tab === 'active' ? ['pending', 'accepted', 'on_the_way', 'in_progress'].includes(b.status) : ['completed', 'cancelled', 'rejected'].includes(b.status)));

  return (
    <div className="wrap py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h1 className="text-3xl font-extrabold">My bookings</h1><p className="text-lagoon-500">Status updates appear here automatically.</p></div>
        <div className="flex gap-1 rounded-full bg-white p-1 shadow-lift">
          {[['active', 'Upcoming'], ['history', 'History']].map(([v, l]) => <button key={v} onClick={() => setTab(v)} className={`rounded-full px-5 py-2 text-sm font-semibold ${tab === v ? 'bg-gradient-to-br from-jade-500 to-lagoon-800 text-white shadow-glow' : 'text-lagoon-600'}`}>{l}</button>)}
        </div>
      </div>
      <div className="mt-7 space-y-4">
        {error ? <EmptyState title="Couldn't load bookings" text={error} action={<button className="btn-primary" onClick={load}>Try again</button>} />
          : !bookings ? [0, 1, 2].map((i) => <Skeleton key={i} className="h-32" />)
          : list.length === 0 ? <EmptyState title={tab === 'active' ? 'No upcoming bookings' : 'No past bookings yet'} text="Book a trusted professional in under a minute." action={<Link to="/services" className="btn-primary">Browse services</Link>} />
          : list.map((b) => (
            <article key={b._id} className="card overflow-hidden">
              <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                <ServiceIcon name={b.service?.icon} category={b.service?.category} box="h-14 w-14" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><h3 className="font-display text-lg font-bold">{b.service?.name}</h3><StatusBadge status={b.status} /><PayBadge status={b.paymentStatus} /></div>
                  <p className="mt-1 text-sm text-lagoon-500">with <Link className="font-semibold text-lagoon-700 underline" to={`/providers/${b.provider?._id}`}>{b.provider?.name}</Link> · {b.code}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-lagoon-600"><span className="flex items-center gap-1.5"><CalendarClock size={14} /> {fmtDateTime(b.scheduledAt)}</span><span className="flex items-center gap-1.5"><MapPin size={14} /> {b.address}</span></p>
                </div>
                <div className="text-right"><p className="font-display text-xl font-extrabold">{money(b.price)}</p><p className="text-xs text-lagoon-400">{b.paymentMethod === 'cod' ? 'Cash on delivery' : 'Online'}</p></div>
              </div>
              <div className="flex flex-wrap items-center gap-2 border-t border-lagoon-100 bg-lagoon-50/50 px-5 py-3">
                <button className="btn-soft btn-sm" onClick={() => setOpen(open === b._id ? null : b._id)} aria-expanded={open === b._id}>Track <ChevronDown size={14} className={open === b._id ? 'rotate-180' : ''} /></button>
                {b.paymentMethod === 'online' && b.paymentStatus === 'unpaid' && !['cancelled', 'rejected'].includes(b.status) && <button className="btn-accent btn-sm" onClick={() => payNow(b)} disabled={busy === `pay${b._id}`}><CreditCard size={14} /> Pay now</button>}
                {['pending', 'accepted'].includes(b.status) && <button className="btn-danger btn-sm" onClick={() => cancel(b)} disabled={busy === b._id}>{busy === b._id && <Spinner />} Cancel</button>}
                {b.status === 'completed' && !b.reviewed && <button className="btn-primary btn-sm" onClick={() => { setForm({ ...form, rating: 5, comment: '' }); setReview(b); }}><Star size={14} /> Rate</button>}
                <button className="btn-outline btn-sm ml-auto" onClick={() => { setForm({ ...form, subject: '', message: '' }); setReport(b); }}><Flag size={14} /> Report a problem</button>
              </div>
              {open === b._id && <div className="border-t border-lagoon-100 p-5"><Timeline booking={b} /></div>}
            </article>
          ))}
      </div>

      <Modal open={Boolean(review)} onClose={() => setReview(null)} title={`Rate ${review?.provider?.name || 'your provider'}`}>
        <form onSubmit={submitReview} className="space-y-4">
          <StarInput value={form.rating} onChange={(rating) => setForm({ ...form, rating })} />
          <Field label="Your review (optional)"><textarea className="input" rows={4} maxLength={600} value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} placeholder="What went well? What could be better?" /></Field>
          <button className="btn-primary w-full" disabled={busy === 'rv'}>{busy === 'rv' && <Spinner />} Submit review</button>
        </form>
      </Modal>
      <Modal open={Boolean(report)} onClose={() => setReport(null)} title={`Report a problem · ${report?.code || ''}`}>
        <form onSubmit={submitReport} className="space-y-4">
          <Field label="Subject"><input className="input" minLength={3} maxLength={120} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required /></Field>
          <Field label="What happened?"><textarea className="input" rows={4} minLength={10} maxLength={1500} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required /></Field>
          <button className="btn-primary w-full" disabled={busy === 'rp'}>{busy === 'rp' && <Spinner />} Send to our team</button>
        </form>
      </Modal>
    </div>
  );
}
