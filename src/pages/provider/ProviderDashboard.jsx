import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Briefcase, CalendarClock, CheckCircle2, Clock, Hourglass, LayoutDashboard, MapPin, Phone, Star, UserCog, Wallet, XCircle } from 'lucide-react';
import api, { errMsg } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import useLive from '../../hooks/useLive';
import { BarChart, EmptyState, Field, PageLoader, PayBadge, ServiceIcon, Skeleton, Spinner, StarInput, Stars, StatCard, StatusBadge } from '../../components/ui';
import { fmtDate, fmtDateTime, money, monthLabel } from '../../lib/format';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const NEXT = { accepted: ['on_the_way', 'Set on the way'], on_the_way: ['in_progress', 'Start job'], in_progress: ['completed', 'Mark completed'] };

function Jobs({ bookings, reload }) {
  const [filter, setFilter] = useState('pending');
  const [busy, setBusy] = useState('');
  const groups = { pending: ['pending'], active: ['accepted', 'on_the_way', 'in_progress'], done: ['completed', 'cancelled', 'rejected'] };
  const list = bookings.filter((b) => filter === 'all' || groups[filter].includes(b.status));
  const move = async (b, status, ok) => {
    setBusy(b._id + status);
    try { await api.patch(`/bookings/${b._id}/status`, { status }); toast.success(ok); await reload(); } catch (e) { toast.error(errMsg(e)); } finally { setBusy(''); }
  };
  const count = (k) => bookings.filter((b) => groups[k].includes(b.status)).length;
  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2">
        {[['pending', `Requests (${count('pending')})`], ['active', `Active (${count('active')})`], ['done', 'Past jobs'], ['all', 'All']].map(([v, l]) => (
          <button key={v} onClick={() => setFilter(v)} className={`rounded-full px-4 py-2 text-sm font-semibold ${filter === v ? 'bg-gradient-to-br from-jade-500 to-lagoon-800 text-white shadow-glow' : 'bg-white text-lagoon-600 shadow-lift'}`}>{l}</button>
        ))}
      </div>
      {list.length === 0 ? <EmptyState title={filter === 'pending' ? 'No new requests' : 'Nothing here yet'} text="New booking requests show up here the moment a customer books you." /> : (
        <div className="space-y-4">
          {list.map((b) => (
            <article key={b._id} className="card p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <ServiceIcon name={b.service?.icon} category={b.service?.category} box="h-14 w-14" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><h3 className="font-display text-lg font-bold">{b.service?.name}</h3><StatusBadge status={b.status} /><PayBadge status={b.paymentStatus} /></div>
                  <p className="mt-1 text-sm text-lagoon-500">{b.code} · {b.customer?.name}</p>
                  <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-lagoon-600">
                    <span className="flex items-center gap-1.5"><CalendarClock size={14} /> {fmtDateTime(b.scheduledAt)}</span>
                    <span className="flex items-center gap-1.5"><MapPin size={14} /> {b.address}{b.city ? `, ${b.city}` : ''}</span>
                    {b.phone && <a className="flex items-center gap-1.5 underline" href={`tel:${b.phone}`}><Phone size={14} /> {b.phone}</a>}
                  </div>
                  {b.notes && <p className="mt-2 rounded-xl bg-lagoon-50 px-3 py-2 text-sm text-lagoon-700">“{b.notes}”</p>}
                </div>
                <div className="text-right"><p className="text-xs text-lagoon-400">You earn</p><p className="font-display text-xl font-extrabold">{money(b.providerEarning)}</p><p className="text-xs text-lagoon-400">{b.paymentMethod === 'cod' ? 'Collect cash' : 'Paid online'}</p></div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-lagoon-100 pt-4">
                {b.status === 'pending' && <>
                  <button className="btn-primary btn-sm" disabled={!!busy} onClick={() => move(b, 'accepted', 'Booking accepted')}>{busy === b._id + 'accepted' ? <Spinner /> : <CheckCircle2 size={14} />} Accept</button>
                  <button className="btn-danger btn-sm" disabled={!!busy} onClick={() => move(b, 'rejected', 'Booking declined')}><XCircle size={14} /> Decline</button>
                </>}
                {NEXT[b.status] && <button className="btn-accent btn-sm" disabled={!!busy} onClick={() => move(b, NEXT[b.status][0], 'Status updated')}>{busy === b._id + NEXT[b.status][0] && <Spinner />} {NEXT[b.status][1]}</button>}
                {b.status === 'accepted' && <button className="btn-outline btn-sm" disabled={!!busy} onClick={() => window.confirm('Cancel this accepted job?') && move(b, 'cancelled', 'Booking cancelled')}>Cancel job</button>}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function Overview({ stats, bookings, setTab }) {
  const pending = bookings.filter((b) => b.status === 'pending').length;
  const upcoming = bookings.filter((b) => ['accepted', 'on_the_way', 'in_progress'].includes(b.status)).sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt)).slice(0, 4);
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Wallet} label="Total earnings" value={money(stats?.earnings)} sub="after commission" tone="bg-jade-100 text-jade-600" />
        <StatCard icon={Briefcase} label="Jobs completed" value={stats?.completedJobs ?? 0} />
        <StatCard icon={Star} label="Average rating" value={stats?.rating ? stats.rating.toFixed(1) : '–'} sub={`${stats?.reviewsCount || 0} reviews`} tone="bg-marigold-100 text-marigold-600" />
        <button onClick={() => setTab('jobs')} className="text-left"><StatCard icon={Hourglass} label="New requests" value={pending} sub="waiting for you" tone="bg-sky-100 text-sky-700" /></button>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="card p-6"><h3 className="mb-5 text-lg font-bold">Earnings, last six months</h3><BarChart data={(stats?.monthly || []).map((m) => ({ ...m, short: monthLabel(m.label) }))} valueKey="earnings" format={(v) => `${Math.round(v / 1000)}k`} /></div>
        <div className="card p-6">
          <h3 className="mb-4 text-lg font-bold">Coming up</h3>
          {upcoming.length === 0 ? <p className="text-sm text-lagoon-400">No accepted jobs scheduled.</p> : <ul className="space-y-3">{upcoming.map((b) => <li key={b._id} className="flex items-center gap-3"><Clock size={16} className="text-lagoon-400" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{b.service?.name} · {b.customer?.name}</p><p className="text-xs text-lagoon-500">{fmtDateTime(b.scheduledAt)}</p></div><StatusBadge status={b.status} /></li>)}</ul>}
        </div>
      </div>
    </div>
  );
}

function Reviews() {
  const [list, setList] = useState(null);
  useEffect(() => { api.get('/providers/me/reviews').then((r) => setList(r.data.reviews)).catch((e) => { toast.error(errMsg(e)); setList([]); }); }, []);
  if (!list) return <Skeleton className="h-40" />;
  if (!list.length) return <EmptyState title="No reviews yet" text="Complete jobs to start collecting reviews from customers." />;
  return <div className="grid gap-4 md:grid-cols-2">{list.map((r) => <div key={r._id} className="card p-5"><div className="flex justify-between"><b>{r.customer?.name}</b><span className="text-xs text-lagoon-400">{fmtDate(r.createdAt)}</span></div><div className="mt-1 flex items-center gap-2 text-xs text-lagoon-500"><Stars value={r.rating} /> {r.service?.name}</div>{r.comment && <p className="mt-2 text-sm text-lagoon-700">{r.comment}</p>}</div>)}</div>;
}

function ProfileTab() {
  const { user, refresh } = useAuth();
  const p = user.provider;
  const ids = (p.services || []).map((s) => s._id || s);
  const [all, setAll] = useState([]);
  const [f, setF] = useState({ title: p.title || '', bio: p.bio || '', experience: p.experience || 0, city: user.city || '', services: ids, isAvailable: p.isAvailable, days: p.availability?.days || [], from: p.availability?.from || '09:00', to: p.availability?.to || '18:00' });
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.get('/services', { params: { category: p.category } }).then((r) => setAll(r.data.services)).catch(() => {}); }, [p.category]);
  const flip = (k, v) => setF((s) => ({ ...s, [k]: s[k].includes(v) ? s[k].filter((x) => x !== v) : [...s[k], v] }));
  const save = async (e) => {
    e.preventDefault();
    if (!f.services.length) return toast.error('Keep at least one service selected');
    setBusy(true);
    try {
      await api.patch('/providers/me', { title: f.title, bio: f.bio, experience: Number(f.experience), city: f.city, services: f.services, isAvailable: f.isAvailable, availability: { days: f.days, from: f.from, to: f.to } });
      await refresh(); toast.success('Profile and availability saved');
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={save} className="grid gap-6 lg:grid-cols-2">
      <div className="card space-y-4 p-6">
        <h3 className="text-lg font-bold">Your public profile</h3>
        <Field label="Professional title"><input className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} required /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Years of experience"><input type="number" min="0" max="60" className="input" value={f.experience} onChange={(e) => setF({ ...f, experience: e.target.value })} /></Field>
          <Field label="City"><input className="input" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></Field>
        </div>
        <Field label="About you"><textarea rows={4} maxLength={800} className="input" value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} /></Field>
        <div><span className="label">Services you offer</span><div className="flex flex-wrap gap-2">{all.map((s) => <button type="button" key={s._id} aria-pressed={f.services.includes(s._id)} onClick={() => flip('services', s._id)} className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold ${f.services.includes(s._id) ? 'border-lagoon-800 bg-lagoon-800 text-white' : 'border-lagoon-200 bg-white'}`}>{s.name}</button>)}</div></div>
      </div>
      <div className="card space-y-5 p-6">
        <h3 className="text-lg font-bold">Availability</h3>
        <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-lagoon-50 p-4">
          <span><b className="block">Accepting new bookings</b><span className="text-sm text-lagoon-500">Turn off when you are on leave</span></span>
          <input type="checkbox" className="h-6 w-6 accent-lagoon-800" checked={f.isAvailable} onChange={(e) => setF({ ...f, isAvailable: e.target.checked })} />
        </label>
        <div><span className="label">Working days</span><div className="flex flex-wrap gap-2">{DAYS.map((d) => <button type="button" key={d} aria-pressed={f.days.includes(d)} onClick={() => flip('days', d)} className={`h-11 w-14 rounded-xl border text-sm font-semibold ${f.days.includes(d) ? 'border-lagoon-800 bg-lagoon-800 text-white' : 'border-lagoon-200 bg-white'}`}>{d}</button>)}</div></div>
        <div className="grid gap-4 sm:grid-cols-2"><Field label="From"><input type="time" className="input" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} /></Field><Field label="To"><input type="time" className="input" value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} /></Field></div>
        <button className="btn-primary w-full" disabled={busy}>{busy && <Spinner />} Save changes</button>
      </div>
    </form>
  );
}

export default function ProviderDashboard() {
  const { user, refresh } = useAuth();
  const [tab, setTab] = useState('overview');
  const [bookings, setBookings] = useState(null);
  const [stats, setStats] = useState(null);
  const status = user.provider?.status;
  const approved = status === 'approved';

  const load = useCallback(async () => {
    await refresh();
    if (!approved) return;
    try {
      const [b, s] = await Promise.all([api.get('/bookings'), api.get('/providers/me/stats')]);
      setBookings(b.data.bookings); setStats(s.data.stats);
    } catch (e) { toast.error(errMsg(e)); }
  }, [approved, refresh]);
  useEffect(() => { load(); }, [approved]); // eslint-disable-line
  useLive(load);

  const tabs = [['overview', 'Overview', LayoutDashboard], ['jobs', 'Jobs', Briefcase], ['reviews', 'Reviews', Star], ['profile', 'Profile & availability', UserCog]];
  return (
    <div className="wrap py-10">
      <h1 className="text-3xl font-extrabold">Hello, {user.name.split(' ')[0]}</h1>
      {status === 'pending' && <div className="mt-6 rounded-2xl border border-marigold-300 bg-marigold-50 p-5"><b className="font-display text-lg">Your application is under review</b><p className="mt-1 text-sm text-lagoon-700">An admin will verify your details soon. You can finish your profile now. Customers can book you once you are approved.</p></div>}
      {status === 'rejected' && <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5"><b className="font-display text-lg text-red-800">Your application was not approved</b><p className="mt-1 text-sm text-red-700">{user.provider.rejectionReason || 'Please contact support for details.'}</p></div>}
      {status !== 'rejected' && (
        <>
          <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
            {tabs.filter(([k]) => approved || k === 'profile').map(([k, l, Icon]) => (
              <button key={k} onClick={() => setTab(k)} className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${(approved ? tab : 'profile') === k ? 'bg-gradient-to-br from-jade-500 to-lagoon-800 text-white shadow-glow' : 'bg-white text-lagoon-600 shadow-lift'}`}><Icon size={16} /> {l}</button>
            ))}
          </div>
          <div className="mt-6">
            {!approved ? <ProfileTab /> : !bookings ? <PageLoader /> : tab === 'overview' ? <Overview stats={stats} bookings={bookings} setTab={setTab} /> : tab === 'jobs' ? <Jobs bookings={bookings} reload={load} /> : tab === 'reviews' ? <Reviews /> : <ProfileTab />}
          </div>
        </>
      )}
    </div>
  );
}
