import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BadgeCheck, Briefcase, CalendarDays, MapPin } from 'lucide-react';
import api, { errMsg } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Avatar, EmptyState, PageLoader, ServiceIcon, Stars } from '../components/ui';
import { fmtDate, money } from '../lib/format';

export default function ProviderProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get(`/providers/${id}`).then((r) => setData(r.data)).catch((e) => setError(errMsg(e))); }, [id]);
  if (error) return <div className="wrap py-16"><EmptyState title="Provider not found" text={error} action={<Link to="/services" className="btn-primary">Browse services</Link>} /></div>;
  if (!data) return <PageLoader />;
  const { provider, reviews } = data;
  const p = provider.provider;
  const canBook = !user || user.role === 'customer';

  return (
    <div className="wrap grid gap-8 py-10 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-8">
        <div className="card flex flex-col gap-5 p-7 sm:flex-row sm:items-center">
          <Avatar name={provider.name} size="h-24 w-24 text-3xl" tone={p.category === 'health' ? 'bg-jade-500 text-white' : 'bg-lagoon-800 text-marigold-400'} />
          <div>
            <h1 className="flex items-center gap-2 text-3xl font-extrabold">{provider.name} <BadgeCheck className="text-jade-500" /></h1>
            <p className="text-lagoon-600">{p.title}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-lagoon-600">
              <span className="flex items-center gap-2"><Stars value={p.rating} size={16} /> <b>{p.rating ? p.rating.toFixed(1) : 'No ratings yet'}</b> {p.reviewsCount > 0 && `(${p.reviewsCount})`}</span>
              <span className="flex items-center gap-1.5"><Briefcase size={15} /> {p.experience} years</span>
              <span className="flex items-center gap-1.5"><BadgeCheck size={15} /> {p.completedJobs} jobs completed</span>
              {provider.city && <span className="flex items-center gap-1.5"><MapPin size={15} /> {provider.city}</span>}
            </div>
          </div>
        </div>
        {p.bio && <div><h2 className="text-xl font-extrabold">About</h2><p className="mt-2 max-w-2xl leading-relaxed text-lagoon-700">{p.bio}</p></div>}
        <div>
          <h2 className="text-xl font-extrabold">Reviews</h2>
          <div className="mt-4 space-y-3">
            {reviews.length === 0 ? <EmptyState title="No reviews yet" text="Reviews appear here after customers complete a booking." /> : reviews.map((r) => (
              <div key={r._id} className="card p-5">
                <div className="flex items-center justify-between"><span className="font-semibold">{r.customer?.name}</span><span className="text-xs text-lagoon-400">{fmtDate(r.createdAt)}</span></div>
                <div className="mt-1 flex items-center gap-2 text-xs text-lagoon-500"><Stars value={r.rating} /> {r.service?.name}</div>
                {r.comment && <p className="mt-2 text-sm text-lagoon-700">{r.comment}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div className="card p-5">
          <h2 className="font-display text-lg font-bold">Book {provider.name.split(' ')[0]}</h2>
          <p className={`mt-1 flex items-center gap-2 text-sm font-semibold ${p.isAvailable ? 'text-jade-600' : 'text-slate-500'}`}><CalendarDays size={15} /> {p.isAvailable ? `${p.availability.days.join(', ')} · ${p.availability.from}–${p.availability.to}` : 'Not taking bookings right now'}</p>
          <div className="mt-4 space-y-2">
            {p.services.map((s) => (
              <div key={s._id} className="flex items-center gap-3 rounded-2xl border border-lagoon-100 p-3">
                <ServiceIcon name={s.icon} category={s.category} size={18} box="h-9 w-9" />
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{s.name}</p><p className="text-xs text-lagoon-500">from {money(s.basePrice)}</p></div>
                {canBook && p.isAvailable && <Link to={`/book/${s._id}?provider=${provider._id}`} className="btn-primary btn-sm">Book</Link>}
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
