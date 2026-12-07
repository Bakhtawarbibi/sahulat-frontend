import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import api, { errMsg } from '../lib/api';
import { ServiceCard } from '../components/cards';
import { EmptyState, Skeleton } from '../components/ui';

export default function Services() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || '';
  const sort = params.get('sort') || '';
  const [text, setText] = useState(params.get('q') || '');
  const [services, setServices] = useState(null);
  const [error, setError] = useState('');

  const set = (k, v) => { const n = new URLSearchParams(params); v ? n.set(k, v) : n.delete(k); setParams(n, { replace: true }); };
  useEffect(() => { const t = setTimeout(() => set('q', text.trim()), 350); return () => clearTimeout(t); }, [text]); // eslint-disable-line

  const q = params.get('q') || '';
  useEffect(() => {
    setServices(null); setError('');
    api.get('/services', { params: { q, category, sort } }).then((r) => setServices(r.data.services)).catch((e) => setError(errMsg(e)));
  }, [q, category, sort]);

  const tabs = [['', 'All'], ['home', 'Home'], ['health', 'Health']];
  return (
    <div className="wrap py-10">
      <h1 className="text-4xl font-extrabold">Find a service</h1>
      <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-lagoon-400" />
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Search electrician, nurse, AC…" aria-label="Search" className="input rounded-full py-3 pl-11 pr-10" />
          {text && <button onClick={() => setText('')} aria-label="Clear" className="absolute right-3 top-1/2 -translate-y-1/2 text-lagoon-400"><X size={16} /></button>}
        </div>
        <div className="flex gap-1 rounded-full bg-white p-1 shadow-lift" role="tablist">
          {tabs.map(([v, l]) => <button key={l} role="tab" aria-selected={category === v} onClick={() => set('category', v)} className={`rounded-full px-5 py-2 text-sm font-semibold transition ${category === v ? 'bg-gradient-to-br from-jade-500 to-lagoon-800 text-white shadow-glow' : 'text-lagoon-600 hover:bg-lagoon-50'}`}>{l}</button>)}
        </div>
        <select value={sort} onChange={(e) => set('sort', e.target.value)} aria-label="Sort" className="input w-full rounded-full md:w-48">
          <option value="">Sort: Featured</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option>
        </select>
      </div>
      <div className="mt-8">
        {error ? <EmptyState title="We couldn't load services" text={error} action={<button className="btn-primary" onClick={() => setParams(params)}>Try again</button>} />
          : !services ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-52" />)}</div>
          : services.length === 0 ? <EmptyState title="No services match your search" text="Try a different word, or clear the filters to see everything we offer." action={<button className="btn-soft" onClick={() => { setText(''); setParams({}); }}>Clear filters</button>} />
          : <><p className="mb-4 text-sm text-lagoon-500">{services.length} service{services.length > 1 ? 's' : ''}</p><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{services.map((s) => <ServiceCard key={s._id} service={s} />)}</div></>}
      </div>
    </div>
  );
}
