import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, LogOut, LayoutDashboard, CalendarCheck, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Logo = ({ light = false }) => (
  <span className="group flex items-center gap-2.5">
    <svg viewBox="0 0 64 64" className="h-9 w-9 transition duration-500 group-hover:rotate-[-8deg] group-hover:scale-110" aria-hidden>
      <rect width="64" height="64" rx="18" fill={light ? '#FB923C' : '#065F46'} />
      <path d="M32 14c-8 0-14 5-14 12 0 5 3 8 8 10l6 2c3 1 4 2 4 4 0 3-3 5-7 5-4 0-7-2-8-5l-6 2c2 6 8 10 14 10 9 0 15-5 15-12 0-5-3-8-8-10l-6-2c-3-1-4-2-4-4 0-2 2-4 5-4 3 0 6 2 7 4l6-2c-2-5-7-10-14-10Z" fill={light ? '#04372B' : '#FB923C'} />
    </svg>
    <span className={`font-display text-xl font-extrabold ${light ? 'text-white' : 'text-lagoon-900'}`}>Sahulat <span className="font-medium opacity-60">سہولت</span></span>
  </span>
);

const dashFor = { customer: ['/bookings', 'My bookings', CalendarCheck], provider: ['/provider', 'Provider dashboard', LayoutDashboard], admin: ['/admin', 'Admin dashboard', LayoutDashboard] };

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const nav = useNavigate();
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const link = ({ isActive }) => `rounded-full px-4 py-2 text-sm font-semibold transition duration-200 ${isActive ? 'bg-lagoon-800 text-white shadow-glow' : 'text-lagoon-700 hover:bg-jade-100/70 hover:text-lagoon-800'}`;
  const [dashTo, dashLabel, DashIcon] = user ? dashFor[user.role] : [];
  const item = 'flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition hover:bg-jade-50';

  return (
    <header className={`sticky top-0 z-40 border-b backdrop-blur-xl transition duration-300 ${scrolled ? 'border-lagoon-100 bg-white/85 shadow-lift' : 'border-transparent bg-paper/70'}`}>
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link to="/" aria-label="Sahulat home" onClick={() => setOpen(false)}><Logo /></Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          <NavLink to="/services" end className={link}>All services</NavLink>
          <NavLink to="/services?category=home" className={({ isActive }) => link({ isActive: false })}>Home</NavLink>
          <NavLink to="/services?category=health" className={({ isActive }) => link({ isActive: false })}>Health</NavLink>
          {!user && <NavLink to="/register?role=provider" className={link}>Become a provider</NavLink>}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <div className="relative">
              <button onClick={() => setMenu((m) => !m)} className="flex items-center gap-2 rounded-full border border-lagoon-200 bg-white py-1.5 pl-1.5 pr-4 text-sm font-semibold transition hover:border-jade-500 hover:shadow-lift" aria-haspopup="menu" aria-expanded={menu}>
                <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-lagoon-700 to-lagoon-900 text-xs font-bold text-marigold-400">{user.name[0]}</span>
                {user.name.split(' ')[0]}
              </button>
              <AnimatePresence>
                {menu && (
                  <motion.div initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.97 }} transition={{ duration: 0.15 }} className="card absolute right-0 mt-2 w-56 origin-top-right overflow-hidden p-1.5" role="menu" onClick={() => setMenu(false)}>
                    <Link to={dashTo} className={item}><DashIcon size={16} /> {dashLabel}</Link>
                    <Link to="/profile" className={item}><UserRound size={16} /> Profile</Link>
                    <button onClick={() => { logout(); nav('/'); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"><LogOut size={16} /> Log out</button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <Link to="/login" className="btn-soft">Log in</Link>
              <Link to="/register" className="btn-primary">Sign up</Link>
            </>
          )}
        </div>
        <button className="rounded-full p-2 transition hover:bg-jade-100 md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">{open ? <X /> : <Menu />}</button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden md:hidden">
            <div className="wrap space-y-1 pb-4" onClick={() => setOpen(false)}>
              <Link to="/services" className="block rounded-xl px-3 py-3 font-semibold hover:bg-jade-100/70">All services</Link>
              <Link to="/services?category=home" className="block rounded-xl px-3 py-3 font-semibold hover:bg-jade-100/70">Home services</Link>
              <Link to="/services?category=health" className="block rounded-xl px-3 py-3 font-semibold hover:bg-jade-100/70">Health services</Link>
              {user ? (
                <>
                  <Link to={dashTo} className="block rounded-xl px-3 py-3 font-semibold hover:bg-jade-100/70">{dashLabel}</Link>
                  <Link to="/profile" className="block rounded-xl px-3 py-3 font-semibold hover:bg-jade-100/70">Profile</Link>
                  <button onClick={() => { logout(); nav('/'); }} className="block w-full rounded-xl px-3 py-3 text-left font-semibold text-red-600 hover:bg-red-50">Log out</button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-2"><Link to="/login" className="btn-soft">Log in</Link><Link to="/register" className="btn-primary">Sign up</Link></div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
