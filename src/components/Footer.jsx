import { Link } from 'react-router-dom';
import { Logo } from './Navbar';

export default function Footer() {
  return (
    <footer className="mt-24 bg-lagoon-900 text-lagoon-200">
      <div className="wrap grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-lagoon-300">Verified electricians, plumbers, nurses and doctors, booked in a minute and tracked until the job is done.</p>
        </div>
        <div>
          <h4 className="mb-3 text-base font-bold text-white">Services</h4>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-white" to="/services?category=home">Home services</Link></li>
            <li><Link className="hover:text-white" to="/services?category=health">Health services</Link></li>
            <li><Link className="hover:text-white" to="/services">Browse everything</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-base font-bold text-white">Work with us</h4>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-white" to="/register?role=provider">Become a provider</Link></li>
            <li><Link className="hover:text-white" to="/login">Log in</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-lagoon-400">© {new Date().getFullYear()} Sahulat. Trusted help, at your door.</div>
    </footer>
  );
}
