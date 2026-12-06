import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, ShieldCheck, Clock, Wallet, ArrowRight, Check, MapPin } from 'lucide-react';
import api from '../lib/api';
import { ServiceCard, ProviderCard } from '../components/cards';
import { Skeleton, ServiceIcon } from '../components/ui';

const STEPS = [
  { key: 'Requested', note: 'Your request reaches Faisal' },
  { key: 'Accepted', note: 'Faisal confirmed your slot' },
  { key: 'On the way', note: 'Arriving in about 20 minutes' },
  { key: 'Working', note: 'AC service in progress' },
  { key: 'Done', note: 'Paid and ready to review' },
];

function TrackerPreview() {
  const [i, setI] = useState(1);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % STEPS.length), 2400);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-br from-marigold-400/40 via-jade-400/20 to-transparent blur-2xl" />
      <div className="rounded-[1.75rem] bg-lagoon-900 p-6 text-white shadow-float">
        <div className="flex items-center justify-between text-sm text-lagoon-300">
          <span>Booking SH-4F2K</span>
          <span className="flex items-center gap-1.5"><MapPin size={14} /> Clifton, Karachi</span>
        </div>
        <div className="mt-4 flex items-center gap-4">
          <ServiceIcon name="Snowflake" size={26} box="h-14 w-14" />
          <div>
            <p className="font-display text-xl font-bold">AC service and gas top-up</p>
            <p className="text-sm text-lagoon-300">with Faisal Mehmood · 4.9 rating</p>
          </div>
        </div>
        <ol className="mt-7 space-y-0">
          {STEPS.map((s, idx) => {
            const done = idx < i, active = idx === i;
            return (
              <li key={s.key} className="relative flex gap-4 pb-5 last:pb-0">
                {idx < STEPS.length - 1 && <span className={`absolute left-[11px] top-6 h-full w-0.5 transition-colors duration-500 ${done ? 'bg-marigold-400' : 'bg-white/15'}`} />}
                <span className="relative mt-0.5 grid h-6 w-6 shrink-0 place-items-center">
                  {active && <span className="absolute h-6 w-6 animate-pulseRing rounded-full bg-marigold-400" />}
                  <span className={`grid h-6 w-6 place-items-center rounded-full border-2 transition-colors duration-500 ${done ? 'border-marigold-400 bg-marigold-400 text-lagoon-900' : active ? 'border-marigold-400 bg-lagoon-900' : 'border-white/20 bg-lagoon-900'}`}>
                    {done && <Check size={13} strokeWidth={3} />}
                  </span>
                </span>
                <div>
                  <p className={`font-semibold leading-6 transition-colors ${active ? 'text-white' : done ? 'text-lagoon-200' : 'text-lagoon-400'}`}>{s.key}</p>
                  {active && <motion.p key={i} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="text-sm text-marigold-300">{s.note}</motion.p>}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

export default function Home() {
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [services, setServices] = useState(null);
  const [providers, setProviders] = useState(null);

  useEffect(() => {
    api.get('/services').then((r) => setServices(r.data.services)).catch(() => setServices([]));
    api.get('/providers/top').then((r) => setProviders(r.data.providers)).catch(() => setProviders([]));
  }, []);

  const home = services?.filter((s) => s.category === 'home') || [];
  const health = services?.filter((s) => s.category === 'health') || [];

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 -z-10 h-[34rem] bg-gradient-to-b from-lagoon-100/70 to-transparent" />
        <div className="wrap grid items-center gap-12 py-14 lg:grid-cols-[1.1fr_.9fr] lg:py-20">
          <div>
            <h1 className="text-4xl font-extrabold leading-[1.05] sm:text-5xl lg:text-6xl">
              A trusted professional at your door, and you can watch them arrive.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-lagoon-600">Book electricians, plumbers, nurses and doctors in a minute. Every provider is verified by our team before they can accept a job.</p>
            <form onSubmit={(e) => { e.preventDefault(); nav(`/services?q=${encodeURIComponent(q)}`); }} className="mt-8 flex max-w-xl items-center gap-2 rounded-full border border-lagoon-200 bg-white p-1.5 shadow-lift">
              <Search className="ml-3 shrink-0 text-lagoon-400" size={20} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “AC repair” or “physiotherapy”" aria-label="Search services" className="min-w-0 flex-1 bg-transparent px-1 py-2 text-base outline-none placeholder:text-lagoon-300" />
              <button className="btn-primary">Search</button>
            </form>
            <div className="mt-5 flex flex-wrap gap-2 text-sm">
              {['Electrician', 'Plumber', 'Physiotherapy', 'Lab Tests'].map((t) => (
                <Link key={t} to={`/services?q=${encodeURIComponent(t)}`} className="rounded-full border border-lagoon-200 bg-white px-3.5 py-1.5 font-medium text-lagoon-700 hover:border-lagoon-400">{t}</Link>
              ))}
            </div>
            <ul className="mt-9 flex flex-wrap gap-x-7 gap-y-3 text-sm font-medium text-lagoon-600">
              <li className="flex items-center gap-2"><ShieldCheck size={18} className="text-jade-500" /> Admin-verified providers</li>
              <li className="flex items-center gap-2"><Clock size={18} className="text-jade-500" /> Live booking status</li>
              <li className="flex items-center gap-2"><Wallet size={18} className="text-jade-500" /> Pay online or in cash</li>
            </ul>
          </div>
          <TrackerPreview />
        </div>
      </section>

      <section className="wrap grid gap-5 md:grid-cols-2">
        {[{ title: 'Home services', tone: 'from-marigold-100 to-marigold-50', cat: 'home', list: home, dot: 'bg-marigold-500' }, { title: 'Health services', tone: 'from-jade-100 to-jade-50', cat: 'health', list: health, dot: 'bg-jade-500' }].map((c) => (
          <Link key={c.cat} to={`/services?category=${c.cat}`} className={`group rounded-3xl bg-gradient-to-br ${c.tone} p-7 transition hover:shadow-lift`}>
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-extrabold">{c.title}</h2>
              <span className="grid h-10 w-10 place-items-center rounded-full bg-white transition group-hover:translate-x-1"><ArrowRight size={18} /></span>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {!services ? <Skeleton className="h-8 w-full" /> : c.list.map((s) => (
                <span key={s._id} className="flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-sm font-medium"><span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />{s.name}</span>
              ))}
            </div>
          </Link>
        ))}
      </section>

      <section className="wrap mt-20">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div><h2 className="text-3xl font-extrabold">Popular right now</h2><p className="mt-1 text-lagoon-500">Fixed starting prices, no surprises at the door.</p></div>
          <Link to="/services" className="btn-soft hidden sm:inline-flex">See all services</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {!services ? Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-52" />) : services.slice(0, 8).map((s) => <ServiceCard key={s._id} service={s} />)}
        </div>
      </section>

      <section className="wrap mt-20">
        <h2 className="text-3xl font-extrabold">From request to done in three steps</h2>
        <ol className="mt-8 grid gap-5 md:grid-cols-3">
          {[['Pick a service and provider', 'Compare ratings, experience and availability, then choose who you want.'], ['Choose a time and how to pay', 'Set the slot and address. Pay online or hand over cash when the job is finished.'], ['Follow the job, then rate it', 'Status updates as your provider accepts, travels, works and completes.']].map(([t, d], i) => (
            <li key={t} className="card p-6">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-lagoon-800 font-display font-bold text-marigold-400">{i + 1}</span>
              <h3 className="mt-4 text-lg font-bold">{t}</h3>
              <p className="mt-1 text-sm text-lagoon-500">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap mt-20">
        <h2 className="text-3xl font-extrabold">Highest rated providers</h2>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {!providers ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-44" />) : providers.map((p) => <ProviderCard key={p._id} provider={p} action={<Link to={`/providers/${p._id}`} className="btn-soft w-full">View profile</Link>} />)}
        </div>
      </section>

      <section className="wrap mt-20">
        <div className="overflow-hidden rounded-[2rem] bg-lagoon-800 p-8 text-white sm:p-12">
          <div className="grid items-center gap-6 md:grid-cols-[1fr_auto]">
            <div>
              <h2 className="text-3xl font-extrabold sm:text-4xl">Skilled at what you do? Get booked by people nearby.</h2>
              <p className="mt-3 max-w-xl text-lagoon-200">Create a provider profile, set your own hours, and keep most of every job. We handle bookings and payments.</p>
            </div>
            <Link to="/register?role=provider" className="btn-accent px-7 py-3 text-base">Join as a provider</Link>
          </div>
        </div>
      </section>
    </>
  );
}
