import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CalendarCheck, ClipboardList, LayoutDashboard, MessageSquareWarning, Package, Percent, Settings, Star, TrendingUp, UserCheck, Users, Wallet } from 'lucide-react';
import api, { errMsg } from '../../lib/api';
import useLive from '../../hooks/useLive';
import { BarChart, PageLoader, StatCard, StatusBadge } from '../../components/ui';
import { fmtDateTime, money, monthLabel, STATUS } from '../../lib/format';
import { ProvidersTab, UsersTab, ServicesTab, BookingsTab, PaymentsTab, ReviewsTab, ComplaintsTab, SettingsTab } from './AdminTabs';

function Overview({ stats }) {
  const count = Object.values(stats.byStatus).reduce((a, b) => a + b, 0);
  const total = count || 1;
  const monthly = stats.monthly.map((m) => ({ ...m, short: monthLabel(m.label) }));
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={TrendingUp} label="Gross booking value" value={money(stats.revenue.gross)} sub="completed jobs" tone="bg-jade-100 text-jade-600" />
        <StatCard icon={Percent} label="Commission earned" value={money(stats.revenue.commission)} sub={`${money(stats.revenue.payouts)} owed to providers`} tone="bg-marigold-100 text-marigold-600" />
        <StatCard icon={ClipboardList} label="Total bookings" value={count} />
        <StatCard icon={Users} label="Customers" value={stats.users.customer || 0} />
        <StatCard icon={UserCheck} label="Providers" value={stats.users.provider || 0} sub={`${stats.pendingProviders} awaiting approval`} tone="bg-sky-100 text-sky-700" />
        <StatCard icon={MessageSquareWarning} label="Open complaints" value={stats.openComplaints} tone="bg-red-100 text-red-700" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6"><h3 className="mb-5 text-lg font-bold">Revenue, last six months</h3><BarChart data={monthly} valueKey="gross" format={(v) => `${Math.round(v / 1000)}k`} /></div>
        <div className="card p-6"><h3 className="mb-5 text-lg font-bold">Commission, last six months</h3><BarChart data={monthly} valueKey="commission" format={(v) => `${(v / 1000).toFixed(1)}k`} /></div>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h3 className="mb-4 text-lg font-bold">Bookings by status</h3>
          <ul className="space-y-3">{Object.entries(stats.byStatus).map(([s, n]) => <li key={s}><div className="flex justify-between text-sm"><span className="font-medium">{STATUS[s]?.label || s}</span><b>{n}</b></div><div className="mt-1 h-2 overflow-hidden rounded-full bg-lagoon-100"><div className="h-full rounded-full bg-lagoon-600" style={{ width: `${(n / total) * 100}%` }} /></div></li>)}</ul>
        </div>
        <div className="card p-6">
          <h3 className="mb-4 text-lg font-bold">Most booked services</h3>
          <ul className="divide-y divide-lagoon-100">{stats.topServices.map((s) => <li key={s._id} className="flex items-center justify-between py-2.5 text-sm"><span className="font-semibold">{s.name || 'Removed service'}</span><span className="text-lagoon-500">{s.bookings} bookings · {money(s.revenue)}</span></li>)}</ul>
        </div>
      </div>
      <div className="card p-6">
        <h3 className="mb-4 text-lg font-bold">Latest activity</h3>
        <ul className="divide-y divide-lagoon-100">{stats.recent.map((b) => <li key={b._id} className="flex flex-wrap items-center gap-3 py-3 text-sm"><b>{b.code}</b><span className="text-lagoon-600">{b.customer?.name} booked {b.provider?.name} for {b.service?.name}</span><span className="ml-auto text-xs text-lagoon-400">{fmtDateTime(b.createdAt)}</span><StatusBadge status={b.status} /></li>)}</ul>
      </div>
    </div>
  );
}

const TABS = [
  ['overview', 'Overview', LayoutDashboard], ['providers', 'Providers', UserCheck], ['users', 'Users', Users], ['services', 'Services', Package],
  ['bookings', 'Bookings', CalendarCheck], ['payments', 'Payments', Wallet], ['reviews', 'Reviews', Star], ['complaints', 'Complaints', MessageSquareWarning], ['settings', 'Settings', Settings],
];

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const load = useCallback(() => api.get('/admin/stats').then((r) => setStats(r.data.stats)).catch((e) => toast.error(errMsg(e))), []);
  useEffect(() => { load(); }, [load]);
  useLive(load, { interval: 30000 });

  const badge = { providers: stats?.pendingProviders, complaints: stats?.openComplaints };
  return (
    <div className="wrap grid gap-6 py-8 lg:grid-cols-[14rem_1fr]">
      <nav className="flex gap-1 overflow-x-auto pb-1 lg:sticky lg:top-24 lg:flex-col lg:self-start lg:overflow-visible" aria-label="Admin sections">
        {TABS.map(([k, l, Icon]) => (
          <button key={k} onClick={() => setTab(k)} className={`flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${tab === k ? 'bg-lagoon-800 text-white' : 'text-lagoon-700 hover:bg-lagoon-100'}`}>
            <Icon size={18} /> {l}
            {badge[k] > 0 && <span className="ml-auto rounded-full bg-marigold-500 px-2 py-0.5 text-xs font-bold text-lagoon-900">{badge[k]}</span>}
          </button>
        ))}
      </nav>
      <section className="min-w-0">
        <h1 className="mb-6 text-3xl font-extrabold">{TABS.find((t) => t[0] === tab)[1]}</h1>
        {tab === 'overview' ? (stats ? <Overview stats={stats} /> : <PageLoader />)
          : tab === 'providers' ? <ProvidersTab onChange={load} />
          : tab === 'users' ? <UsersTab />
          : tab === 'services' ? <ServicesTab />
          : tab === 'bookings' ? <BookingsTab />
          : tab === 'payments' ? <PaymentsTab />
          : tab === 'reviews' ? <ReviewsTab onChange={load} />
          : tab === 'complaints' ? <ComplaintsTab onChange={load} />
          : <SettingsTab />}
      </section>
    </div>
  );
}
