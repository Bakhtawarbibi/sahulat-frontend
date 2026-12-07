import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Eye, EyeOff, ShieldCheck, Wallet, Clock } from 'lucide-react';
import api, { errMsg } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Field, Spinner } from '../components/ui';
import { Logo } from '../components/Navbar';

const HOME = { customer: '/bookings', provider: '/provider', admin: '/admin' };

function Shell({ title, sub, children }) {
  return (
    <div className="wrap grid min-h-[78vh] items-center gap-10 py-10 lg:grid-cols-2">
      <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="dots relative hidden overflow-hidden rounded-[2rem] bg-gradient-to-br from-lagoon-700 via-lagoon-800 to-lagoon-900 p-10 text-white shadow-float lg:block">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-marigold-500/30 blur-3xl animate-blob" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-jade-400/25 blur-3xl animate-blob [animation-delay:-5s]" />
        <div className="relative">
          <Logo light />
          <h2 className="mt-14 text-4xl font-extrabold leading-tight">Good help should not be <span className="text-marigold-400">hard to find.</span></h2>
          <ul className="mt-8 space-y-4 text-lagoon-100">
            {[[ShieldCheck, 'Every provider is reviewed by our team before taking jobs.'], [Wallet, 'Prices are shown up front, before you book.'], [Clock, 'Follow your booking from request to completion.']].map(([I, t], i) => (
              <motion.li key={t} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.12 }} className="flex items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-marigold-400"><I size={18} /></span>{t}</motion.li>
            ))}
          </ul>
        </div>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.1 }} className="card mx-auto w-full max-w-md p-7 sm:p-8">
        <h1 className="text-3xl font-extrabold">{title}</h1>
        <p className="mt-1 text-lagoon-500">{sub}</p>
        <div className="mt-7">{children}</div>
      </motion.div>
    </div>
  );
}

const PasswordInput = ({ value, onChange, autoComplete }) => {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input className="input pr-11" type={show ? 'text' : 'password'} value={value} onChange={onChange} required autoComplete={autoComplete} />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-lagoon-400">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
    </div>
  );
};

export function Login() {
  const { user, login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [f, setF] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (user) return <Navigate to={loc.state?.from || HOME[user.role]} replace />;

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try { const u = await login(f.email, f.password); toast.success(`Welcome back, ${u.name.split(' ')[0]}`); nav(loc.state?.from || HOME[u.role], { replace: true }); }
    catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <Shell title="Log in" sub="Welcome back. Pick up where you left off.">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email"><input className="input" type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required /></Field>
        <Field label="Password"><PasswordInput autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></Field>
        {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
        <button className="btn-primary w-full py-3" disabled={busy}>{busy && <Spinner />} Log in</button>
      </form>
      <p className="mt-6 text-center text-sm text-lagoon-500">New to Sahulat? <Link to="/register" className="font-bold text-jade-600 underline decoration-marigold-400 decoration-2 underline-offset-4 hover:text-marigold-600">Create an account</Link></p>
    </Shell>
  );
}

export function Register() {
  const { user, register } = useAuth();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [role, setRole] = useState(params.get('role') === 'provider' ? 'provider' : 'customer');
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', city: '' });
  const [pv, setPv] = useState({ category: 'home', services: [], title: '', experience: 1, bio: '' });
  const [all, setAll] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { if (role === 'provider') api.get('/services').then((r) => setAll(r.data.services)).catch(() => {}); }, [role]);
  if (user) return <Navigate to={HOME[user.role]} replace />;
  const options = all.filter((s) => s.category === pv.category);
  const toggle = (id) => setPv((p) => ({ ...p, services: p.services.includes(id) ? p.services.filter((x) => x !== id) : [...p.services, id] }));

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const payload = { ...f, role, ...(role === 'provider' ? { provider: pv } : {}) };
      const u = await register(payload);
      toast.success(role === 'provider' ? 'Application sent. We will review it shortly' : 'Account created. Welcome to Sahulat');
      nav(HOME[u.role], { replace: true });
    } catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  return (
    <Shell title="Create your account" sub={role === 'provider' ? 'Tell us what you do. An admin reviews every application.' : 'Book trusted help in a minute.'}>
      <div className="mb-5 grid grid-cols-2 gap-1 rounded-full bg-lagoon-100 p-1" role="tablist">
        {[['customer', 'I need a service'], ['provider', 'I offer services']].map(([v, l]) => (
          <button key={v} type="button" role="tab" aria-selected={role === v} onClick={() => setRole(v)} className={`rounded-full py-2 text-sm font-semibold transition ${role === v ? 'bg-white shadow-lift' : 'text-lagoon-600'}`}>{l}</button>
        ))}
      </div>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Full name"><input className="input" value={f.name} onChange={set('name')} required autoComplete="name" /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email"><input className="input" type="email" value={f.email} onChange={set('email')} required autoComplete="email" /></Field>
          <Field label="Phone"><input className="input" type="tel" placeholder="+92 300 1234567" value={f.phone} onChange={set('phone')} required autoComplete="tel" /></Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="City"><input className="input" value={f.city} onChange={set('city')} placeholder="Karachi" autoComplete="address-level2" /></Field>
          <Field label="Password" hint="8+ characters with a letter and a number"><PasswordInput autoComplete="new-password" value={f.password} onChange={set('password')} /></Field>
        </div>
        {role === 'provider' && (
          <div className="space-y-4 rounded-2xl border border-lagoon-100 bg-lagoon-50/60 p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Category"><select className="input" value={pv.category} onChange={(e) => setPv({ ...pv, category: e.target.value, services: [] })}><option value="home">Home services</option><option value="health">Health services</option></select></Field>
              <Field label="Professional title"><input className="input" value={pv.title} onChange={(e) => setPv({ ...pv, title: e.target.value })} placeholder="e.g. Licensed electrician" required /></Field>
            </div>
            <div>
              <span className="label">Services you offer</span>
              <div className="flex flex-wrap gap-2">
                {options.map((s) => <button type="button" key={s._id} onClick={() => toggle(s._id)} aria-pressed={pv.services.includes(s._id)} className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${pv.services.includes(s._id) ? 'border-lagoon-700 bg-lagoon-700 text-white shadow-glow' : 'border-lagoon-200 bg-white text-lagoon-700'}`}>{s.name}</button>)}
              </div>
            </div>
            <Field label="Years of experience"><input className="input" type="number" min="0" max="60" value={pv.experience} onChange={(e) => setPv({ ...pv, experience: e.target.value })} /></Field>
            <Field label="About you"><textarea className="input" rows={3} maxLength={800} value={pv.bio} onChange={(e) => setPv({ ...pv, bio: e.target.value })} placeholder="Your experience and how you work" /></Field>
          </div>
        )}
        {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
        <button className="btn-primary w-full py-3" disabled={busy}>{busy && <Spinner />} {role === 'provider' ? 'Submit application' : 'Create account'}</button>
      </form>
      <p className="mt-6 text-center text-sm text-lagoon-500">Already registered? <Link to="/login" className="font-bold text-jade-600 underline decoration-marigold-400 decoration-2 underline-offset-4 hover:text-marigold-600">Log in</Link></p>
    </Shell>
  );
}
