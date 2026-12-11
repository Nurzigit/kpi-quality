import { Outlet } from 'react-router';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';

export function Layout() {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-hidden bg-bg font-sans text-ink">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
