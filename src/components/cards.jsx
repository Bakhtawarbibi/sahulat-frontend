import { Link } from 'react-router-dom';
import { ArrowRight, Clock, MapPin, BadgeCheck } from 'lucide-react';
import { ServiceIcon, CategoryTag, Stars, Avatar } from './ui';
import { money } from '../lib/format';

export function ServiceCard({ service }) {
  return (
    <Link to={`/services/${service.slug}`} className="card group flex h-full flex-col p-5 transition hover:-translate-y-1 hover:border-lagoon-300">
      <div className="flex items-start justify-between">
        <ServiceIcon name={service.icon} category={service.category} />
        <CategoryTag category={service.category} />
      </div>
      <h3 className="mt-4 text-lg font-bold">{service.name}</h3>
      <p className="mt-1 line-clamp-2 flex-1 text-sm text-lagoon-500">{service.description}</p>
      <div className="mt-4 flex items-center justify-between border-t border-lagoon-100 pt-3 text-sm">
        <span><span className="text-lagoon-400">From </span><b className="font-display text-base">{money(service.basePrice)}</b></span>
        <span className="flex items-center gap-1 text-lagoon-400"><Clock size={14} /> {service.duration}</span>
        <ArrowRight size={18} className="text-lagoon-400 transition group-hover:translate-x-1 group-hover:text-lagoon-800" />
      </div>
    </Link>
  );
}

export function ProviderCard({ provider, action }) {
  const p = provider.provider || {};
  return (
    <div className="card flex flex-col p-5">
      <div className="flex items-center gap-3">
        <Avatar name={provider.name} tone={p.category === 'health' ? 'bg-jade-500 text-white' : 'bg-lagoon-800 text-marigold-400'} />
        <div className="min-w-0">
          <Link to={`/providers/${provider._id}`} className="flex items-center gap-1 truncate font-display text-lg font-bold hover:underline">{provider.name} <BadgeCheck size={16} className="shrink-0 text-jade-500" /></Link>
          <p className="truncate text-sm text-lagoon-500">{p.title}</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-lagoon-600">
        <span className="flex items-center gap-1.5"><Stars value={p.rating} /> <b>{p.rating ? p.rating.toFixed(1) : 'New'}</b>{p.reviewsCount > 0 && <span className="text-lagoon-400">({p.reviewsCount})</span>}</span>
        <span>{p.experience} yrs</span>
        {provider.city && <span className="flex items-center gap-1"><MapPin size={14} /> {provider.city}</span>}
      </div>
      <div className="mt-3 flex items-center gap-2 text-xs font-semibold">
        <span className={`h-2 w-2 rounded-full ${p.isAvailable ? 'bg-jade-500' : 'bg-slate-300'}`} />
        <span className={p.isAvailable ? 'text-jade-600' : 'text-slate-500'}>{p.isAvailable ? `Available ${p.availability?.from}–${p.availability?.to}` : 'Not taking bookings'}</span>
      </div>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
