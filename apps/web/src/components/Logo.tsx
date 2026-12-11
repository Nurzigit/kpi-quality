import { Link } from 'react-router';

export function Logo({ to = '/' }: { to?: string }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-2.5 font-display text-[17px] font-bold text-ink hover:text-ink"
    >
      <img src="/favicon.svg" alt="" width={34} height={34} className="rounded-[10px]" />
      KPI Quality
    </Link>
  );
}
