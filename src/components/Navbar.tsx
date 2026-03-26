'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-stone-900/95 backdrop-blur border-b border-stone-800 h-16 flex items-center px-4 md:px-8">
      <div className="flex items-center gap-2 mr-8">
        <span className="text-xl">🍽️</span>
        <span className="text-white font-bold text-lg tracking-tight hidden sm:block">TableServe</span>
      </div>

      <div className="flex items-center gap-1 flex-1">
        <Link
          href="/tables"
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            pathname === '/tables'
              ? 'bg-amber-500 text-stone-950'
              : 'text-stone-400 hover:text-white hover:bg-stone-800'
          }`}
        >
          Tables
        </Link>
        <Link
          href="/menu"
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            pathname === '/menu'
              ? 'bg-amber-500 text-stone-950'
              : 'text-stone-400 hover:text-white hover:bg-stone-800'
          }`}
        >
          Menu
        </Link>
      </div>

      <button
        onClick={handleLogout}
        className="text-stone-400 hover:text-white hover:bg-stone-800 px-4 py-2 rounded-lg text-sm font-medium transition-all"
      >
        Log out
      </button>
    </nav>
  );
}