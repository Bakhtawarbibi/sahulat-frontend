import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Zap, Wrench, Sparkles, Snowflake, PaintBucket, WashingMachine, Hammer, Bug, Stethoscope, Video,
  HeartPulse, FlaskConical, Activity, Ambulance, Pill, Star, X, Loader2, Inbox,
} from 'lucide-react';
import { STATUS, PAYMENT } from '../../lib/format';
const ICONS = { Zap, Wrench, Sparkles, Snowflake, PaintBucket, WashingMachine, Hammer, Bug, Stethoscope, Video, HeartPulse, FlaskConical, Activity, Ambulance, Pill };
export const ICON_NAMES = Object.keys(ICONS);

export function Reveal({ children, delay = 0, y = 22, className = '' }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

export function ServiceIcon({ name, category = 'home', size = 22, box = 'h-12 w-12' }) {
  const Icon = ICONS[name] || Wrench;
  const tone = category === 'health' ? 'bg-gradient-to-br from-jade-100 to-jade-50 text-jade-600' : 'bg-gradient-to-br from-marigold-100 to-marigold-50 text-marigold-600';
  return <span className={`grid shrink-0 place-items-center rounded-2xl transition duration-300 group-hover:scale-110 group-hover:-rotate-6 ${box} ${tone}`}><Icon size={size} strokeWidth={2} /></span>;
}

export const CategoryTag = ({ category }) => (
  <span className={`chip ${category === 'health' ? 'bg-jade-100 text-jade-600' : 'bg-marigold-100 text-marigold-600'}`}>{category === 'health' ? 'Health' : 'Home'}</span>
);
export const StatusBadge = ({ status }) => <span className={`chip ${STATUS[status]?.cls}`}>{STATUS[status]?.label || status}</span>;
export const PayBadge = ({ status }) => <span className={`chip ${PAYMENT[status]?.cls}`}>{PAYMENT[status]?.label || status}</span>;

export const Spinner = ({ className = '' }) => <Loader2 className={`animate-spin ${className}`} size={18} />;
export const PageLoader = ({ label = 'Loading' }) => (
  <div className="grid min-h-[50vh] place-items-center text-lagoon-500" role="status">
    <div className="flex items-center gap-3 text-sm font-medium"><Spinner className="text-lagoon-600" /> {label}…</div>
  </div>
);
export const Skeleton = ({ className = 'h-24' }) => <div className={`skeleton ${className}`} />;

export function EmptyState({ title, text, action }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="card grid place-items-center px-6 py-14 text-center">
      <span className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-jade-100 to-lagoon-50 text-jade-600 animate-float"><Inbox size={26} /></span>
      <h3 className="text-lg font-bold">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-lagoon-500">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  );
}

export function Stars({ value = 0, size = 14 }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={size} className={i <= Math.round(value) ? 'fill-marigold-500 text-marigold-500' : 'text-lagoon-200'} />)}
    </span>
  );
}
export function StarInput({ value, onChange }) {
  return (
    <div className="flex gap-1" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((i) => (
        <button key={i} type="button" onClick={() => onChange(i)} aria-label={`${i} star${i > 1 ? 's' : ''}`} className="rounded-lg p-1 transition hover:scale-110">
          <Star size={30} className={i <= value ? 'fill-marigold-500 text-marigold-500' : 'text-lagoon-200'} />
        </button>
      ))}
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide = false }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 grid place-items-end bg-lagoon-900/55 p-0 backdrop-blur-md sm:place-items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div role="dialog" aria-modal="true" aria-label={title} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            className={`max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-float sm:rounded-3xl ${wide ? 'sm:max-w-2xl' : 'sm:max-w-md'}`}>
            <div className="mb-5 flex items-start justify-between gap-4">
              <h3 className="text-xl font-extrabold">{title}</h3>
              <button onClick={onClose} className="rounded-full p-1.5 text-lagoon-400 hover:bg-lagoon-50" aria-label="Close"><X size={20} /></button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export const Field = ({ label, hint, children }) => (
  <label className="block">
    <span className="label">{label}</span>
    {children}
    {hint && <span className="mt-1 block text-xs text-lagoon-400">{hint}</span>}
  </label>
);

export const Avatar = ({ name = '?', size = 'h-12 w-12', tone = 'bg-gradient-to-br from-lagoon-700 to-lagoon-900 text-marigold-400' }) => (
  <span className={`grid shrink-0 place-items-center rounded-2xl font-display text-lg font-bold ${size} ${tone}`}>
    {name.replace(/^(Dr\.|Nurse)\s+/i, '').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()}
  </span>
);

export const StatCard = ({ icon: Icon, label, value, sub, tone = 'bg-lagoon-50 text-lagoon-600' }) => (
  <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="card card-hover flex items-center gap-4 p-5">
    <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${tone}`}><Icon size={22} /></span>
    <div className="min-w-0">
      <p className="text-sm text-lagoon-500">{label}</p>
      <p className="truncate font-display text-2xl font-extrabold">{value}</p>
      {sub && <p className="text-xs text-lagoon-400">{sub}</p>}
    </div>
  </motion.div>
);

export function BarChart({ data, valueKey, label = 'label', format = (v) => v }) {
  const max = Math.max(1, ...data.map((d) => d[valueKey]));
  if (!data.length) return <p className="py-10 text-center text-sm text-lagoon-400">No completed jobs in the last six months yet.</p>;
  return (
    <div className="flex h-44 items-end gap-3">
      {data.map((d) => (
        <div key={d[label]} className="flex flex-1 flex-col items-center gap-2">
          <span className="text-[11px] font-semibold text-lagoon-500">{format(d[valueKey])}</span>
          <motion.div initial={{ height: 0 }} animate={{ height: `${Math.max(6, (d[valueKey] / max) * 100)}%` }} transition={{ duration: 0.6 }} className="w-full max-w-12 rounded-t-xl bg-gradient-to-t from-lagoon-700 via-jade-500 to-jade-400" />
          <span className="text-xs text-lagoon-400">{d.short}</span>
        </div>
      ))}
    </div>
  );
}
