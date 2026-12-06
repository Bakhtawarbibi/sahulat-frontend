import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, Clock } from 'lucide-react';
import api, { errMsg } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { ProviderCard } from '../components/cards';
import { CategoryTag, EmptyState, PageLoader, ServiceIcon } from '../components/ui';
import { money } from '../lib/format';

export default function ServiceDetail() {
  const { slug } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { setData(null); api.get(`/services/${slug}`).then((r) => setData(r.data)).catch((e) => setError(errMsg(e))); }, [slug]);
  if (error) return <div className="wrap py-16"><EmptyState title="Service not found" text={error} action={<Link to="/services" className="btn-primary">Browse services</Link>} /></div>;
  if (!data) return <PageLoader />;
  const { service, providers } = data;
  const canBook = !user || user.role === 'customer';

  return (
    <div className="wrap py-10">
      <div className={`rounded-[2rem] p-7 sm:p-10 ${service.category === 'health' ? 'bg-gradient-to-br from-jade-100 to-jade-50' : 'bg-gradient-to-br from-marigold-100 to-marigold-50'}`}>
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-5">
            <ServiceIcon name={service.icon} category={service.category} size={32} box="h-20 w-20 bg-white" />
            <div>
              <CategoryTag category={service.category} />
              <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{service.name}</h1>
              <p className="mt-2 max-w-2xl text-lagoon-700">{service.description}</p>
            </div>
          </div>
          <div className="shrink-0 rounded-2xl bg-white px-6 py-4 text-center shadow-lift">
            <p className="text-sm text-lagoon-500">Starting at</p>
            <p className="font-display text-3xl font-extrabold">{money(service.basePrice)}</p>
            <p className="mt-1 flex items-center justify-center gap-1 text-sm text-lagoon-500"><Clock size={14} /> {service.duration}</p>
          </div>
        </div>
        {service.features?.length > 0 && (
          <ul className="mt-7 grid gap-x-8 gap-y-2 sm:grid-cols-2">
            {service.features.map((f) => <li key={f} className="flex items-center gap-2 text-sm font-medium"><Check size={16} className="text-jade-600" /> {f}</li>)}
          </ul>
        )}
      </div>

      <h2 className="mt-12 text-2xl font-extrabold">Choose your provider</h2>
      <p className="text-sm text-lagoon-500">{providers.length} verified {providers.length === 1 ? 'provider' : 'providers'} offer this service.</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {providers.length === 0 ? <div className="sm:col-span-2 lg:col-span-3"><EmptyState title="No providers yet" text="We're onboarding professionals for this service. Check back soon." /></div>
          : providers.map((p) => (
            <ProviderCard key={p._id} provider={p} action={canBook ? (
              <Link to={`/book/${service._id}?provider=${p._id}`} className={`btn-primary w-full ${!p.provider.isAvailable ? 'pointer-events-none opacity-50' : ''}`}>{p.provider.isAvailable ? `Book ${p.name.split(' ')[0]}` : 'Unavailable'}</Link>
            ) : <p className="text-xs text-lagoon-400">Log in as a customer to book.</p>} />
          ))}
      </div>
    </div>
  );
}
