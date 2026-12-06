import { useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Avatar, Field, Spinner } from '../components/ui';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [f, setF] = useState({ name: user.name, phone: user.phone || '', address: user.address || '', city: user.city || '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [busy, setBusy] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault(); setBusy('p');
    try { const { data } = await api.patch('/auth/me', f); setUser({ ...user, ...data.user }); toast.success('Profile saved'); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(''); }
  };
  const changePw = async (e) => {
    e.preventDefault(); setBusy('w');
    try { await api.patch('/auth/password', pw); setPw({ currentPassword: '', newPassword: '' }); toast.success('Password updated'); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(''); }
  };

  return (
    <div className="wrap max-w-3xl py-10">
      <div className="flex items-center gap-4"><Avatar name={user.name} size="h-16 w-16" /><div><h1 className="text-3xl font-extrabold">{user.name}</h1><p className="text-lagoon-500">{user.email} · {user.role}</p></div></div>
      <form onSubmit={save} className="card mt-8 space-y-4 p-6">
        <h2 className="text-lg font-bold">Personal details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name"><input className="input" value={f.name} onChange={set('name')} required /></Field>
          <Field label="Phone"><input className="input" value={f.phone} onChange={set('phone')} /></Field>
        </div>
        <Field label="Default address" hint="Pre-filled when you book"><input className="input" value={f.address} onChange={set('address')} /></Field>
        <Field label="City"><input className="input" value={f.city} onChange={set('city')} /></Field>
        <button className="btn-primary" disabled={busy === 'p'}>{busy === 'p' && <Spinner />} Save changes</button>
      </form>
      <form onSubmit={changePw} className="card mt-6 space-y-4 p-6">
        <h2 className="text-lg font-bold">Change password</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Current password"><input className="input" type="password" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required /></Field>
          <Field label="New password" hint="8+ characters, a letter and a number"><input className="input" type="password" autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required /></Field>
        </div>
        <button className="btn-outline" disabled={busy === 'w'}>{busy === 'w' && <Spinner />} Update password</button>
      </form>
    </div>
  );
}
