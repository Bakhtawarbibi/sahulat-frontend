import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Banknote, CreditCard, Clock } from 'lucide-react';
import api, { errMsg } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Avatar, EmptyState, Field, PageLoader, ServiceIcon, Spinner, Stars } from '../components/ui';
import { money, toLocalInput } from '../lib/format';

export default function Book() {
  const { serviceId } = useParams();
  const [params] = useSearchParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [data, setData] = useState(null);
  const [pay, setPay] = useState({ cod: true, online: false });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const min = useMemo(() => toLocalInput(new Date(Date.now() + 60 * 60 * 1000)), []);
  const [f, setF] = useState({ provider: params.get('provider') || '', scheduledAt: '', address: user.address || '', city: user.city || '', phone: user.phone || '', notes: '', paymentMethod: 'cod' });

  useEffect(() => {
    api.get(`/services/${serviceId}`).then((r) => setData(r.data)).catch((e) => setError(errMsg(e)));
    api.get('/payments/config').then((r) => setPay(r.data)).catch(() => {});
  }, [serviceId]);

  if (error) return <div className="wrap py-16"><EmptyState title="We can't open this booking" text={error} action={<Link to="/services" className="btn-primary">Browse services</Link>} /></div>;
  if (!data) return <PageLoader />;
  const { service, providers } = data;
  const available = providers.filter((p) => p.provider.isAvailable);
  const chosen = providers.find((p) => p._id === f.provider);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!f.provider) return toast.error('Choose a provider first');
    setBusy(true);
    try {
      const { data: res } = await api.post('/bookings', { ...f, service: service._id, scheduledAt: new Date(f.scheduledAt).toISOString() });
      if (f.paymentMethod === 'online') {
        const { data: co } = await api.post(`/payments/checkout/${res.booking._id}`);
        window.location.href = co.url;
        return;
      }
      toast.success('Booking sent. Your provider will confirm shortly');
      nav('/bookings');
    } catch (err) { toast.error(errMsg(err)); setBusy(false); }
  };

  return (
    <div className="wrap py-10">
      <h1 className="text-3xl font-extrabold">Book {service.name}</h1>
      <form onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-8">
          <section>
            <h2 className="mb-3 text-lg font-bold">Who should come?</h2>
            {available.length === 0 ? <EmptyState title="No providers available right now" text="Everyone offering this service is currently unavailable. Check back soon." /> : (
              <div className="grid gap-3 sm:grid-cols-2">
                {available.map((p) => (
                  <label key={p._id} className={`card flex cursor-pointer items-center gap-3 p-4 transition ${f.provider === p._id ? 'border-lagoon-700 ring-2 ring-lagoon-700' : 'hover:border-lagoon-300'}`}>
                    <input type="radio" name="provider" className="sr-only" checked={f.provider === p._id} onChange={() => setF({ ...f, provider: p._id })} />
                    <Avatar name={p.name} size="h-11 w-11" />
                    <span className="min-w-0"><b className="block truncate">{p.name}</b><span className="flex items-center gap-1.5 text-xs text-lagoon-500"><Stars value={p.provider.rating} size={12} /> {p.provider.rating ? p.provider.rating.toFixed(1) : 'New'} · {p.provider.experience} yrs</span></span>
                  </label>
                ))}
              </div>
            )}
          </section>
          <section className="space-y-4">
            <h2 className="text-lg font-bold">When and where?</h2>
            <Field label="Date and time" hint={chosen ? `${chosen.name.split(' ')[0]} works ${chosen.provider.availability.from}–${chosen.provider.availability.to}` : undefined}><input type="datetime-local" className="input" min={min} value={f.scheduledAt} onChange={set('scheduledAt')} required /></Field>
            <Field label="Full address"><input className="input" value={f.address} onChange={set('address')} placeholder="House, street, area" required minLength={5} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="City"><input className="input" value={f.city} onChange={set('city')} /></Field>
              <Field label="Contact phone"><input className="input" type="tel" value={f.phone} onChange={set('phone')} required /></Field>
            </div>
            <Field label="Notes for the provider (optional)"><textarea className="input" rows={3} maxLength={500} value={f.notes} onChange={set('notes')} placeholder="Describe the problem, gate code, parking…" /></Field>
          </section>
          <section>
            <h2 className="mb-3 text-lg font-bold">How will you pay?</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {[['cod', 'Cash on delivery', 'Pay the provider when the job is done', Banknote, true], ['online', 'Pay online', pay.online ? 'Secure card payment at checkout' : 'Not available right now', CreditCard, pay.online]].map(([v, t, d, Icon, ok]) => (
                <label key={v} className={`card flex items-start gap-3 p-4 transition ${!ok ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'} ${f.paymentMethod === v ? 'border-lagoon-700 ring-2 ring-lagoon-700' : ''}`}>
                  <input type="radio" name="pay" className="sr-only" disabled={!ok} checked={f.paymentMethod === v} onChange={() => setF({ ...f, paymentMethod: v })} />
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-lagoon-50 text-lagoon-700"><Icon size={20} /></span>
                  <span><b className="block">{t}</b><span className="text-sm text-lagoon-500">{d}</span></span>
                </label>
              ))}
            </div>
          </section>
        </div>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6">
            <div className="flex items-center gap-3"><ServiceIcon name={service.icon} category={service.category} /><div><h3 className="font-display text-lg font-bold">{service.name}</h3><p className="flex items-center gap-1 text-sm text-lagoon-500"><Clock size={13} /> {service.duration}</p></div></div>
            <dl className="mt-5 space-y-2 border-t border-lagoon-100 pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-lagoon-500">Provider</dt><dd className="font-semibold">{chosen?.name || 'Not chosen'}</dd></div>
              <div className="flex justify-between"><dt className="text-lagoon-500">Payment</dt><dd className="font-semibold">{f.paymentMethod === 'cod' ? 'Cash on delivery' : 'Online'}</dd></div>
              <div className="flex justify-between border-t border-lagoon-100 pt-3 text-base"><dt className="font-bold">Total</dt><dd className="font-display text-xl font-extrabold">{money(service.basePrice)}</dd></div>
            </dl>
            <button className="btn-primary mt-5 w-full py-3" disabled={busy || !f.provider}>{busy && <Spinner />} {f.paymentMethod === 'online' ? 'Continue to payment' : 'Confirm booking'}</button>
            <p className="mt-3 text-center text-xs text-lagoon-400">You can cancel free of charge until the provider is on the way.</p>
          </div>
        </aside>
      </form>
    </div>
  );
}
