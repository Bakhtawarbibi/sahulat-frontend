export const money = (n = 0) => `Rs ${Number(n).toLocaleString('en-PK')}`;
export const fmtDate = (d) => new Date(d).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' });
export const fmtDateTime = (d) => new Date(d).toLocaleString('en-PK', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
export const monthLabel = (s) => new Date(`${s}-01`).toLocaleDateString('en-PK', { month: 'short' });
export const toLocalInput = (d) => { const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };

export const STATUS = {
  pending: { label: 'Awaiting provider', cls: 'bg-marigold-100 text-marigold-600' },
  accepted: { label: 'Accepted', cls: 'bg-sky-100 text-sky-700' },
  on_the_way: { label: 'On the way', cls: 'bg-indigo-100 text-indigo-700' },
  in_progress: { label: 'In progress', cls: 'bg-violet-100 text-violet-700' },
  completed: { label: 'Completed', cls: 'bg-jade-100 text-jade-600' },
  rejected: { label: 'Declined', cls: 'bg-red-100 text-red-700' },
  cancelled: { label: 'Cancelled', cls: 'bg-slate-200 text-slate-600' },
};
export const PAYMENT = {
  unpaid: { label: 'Unpaid', cls: 'bg-slate-100 text-slate-600' },
  paid: { label: 'Paid', cls: 'bg-jade-100 text-jade-600' },
  refund_pending: { label: 'Refund due', cls: 'bg-marigold-100 text-marigold-600' },
  refunded: { label: 'Refunded', cls: 'bg-sky-100 text-sky-700' },
};
export const FLOW = ['pending', 'accepted', 'on_the_way', 'in_progress', 'completed'];
