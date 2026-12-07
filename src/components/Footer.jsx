import { Link } from 'react-router-dom';
import { Logo } from './Navbar';

const a = 'inline-block transition duration-200 hover:translate-x-1 hover:text-marigold-400';

export default function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden bg-lagoon-900 text-lagoon-200">
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-jade-500/20 blur-3xl animate-blob" />
      <div className="pointer-events-none absolute -bottom-24 right-0 h-72 w-72 rounded-full bg-marigold-500/15 blur-3xl animate-blob" />
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-jade-500 via-marigold-400 to-jade-500" />
      <div className="wrap relative grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-lagoon-300">Verified electricians, plumbers, nurses and doctors, booked in a minute and tracked until the job is done.</p>
        </div>
        <div>
          <h4 className="mb-3 text-base font-bold text-white">Services</h4>
          <ul className="space-y-2 text-sm">
            <li><Link className={a} to="/services?category=home">Home services</Link></li>
            <li><Link className={a} to="/services?category=health">Health services</Link></li>
            <li><Link className={a} to="/services">Browse everything</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-base font-bold text-white">Work with us</h4>
          <ul className="space-y-2 text-sm">
            <li><Link className={a} to="/register?role=provider">Become a provider</Link></li>
            <li><Link className={a} to="/login">Log in</Link></li>
          </ul>
        </div>
      </div>
      <div className="relative border-t border-white/10 py-5 text-center text-xs text-lagoon-300">© {new Date().getFullYear()} Sahulat. Trusted help, at your door.</div>
    </footer>
  );
}
