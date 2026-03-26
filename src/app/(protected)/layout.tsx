import Navbar from '@/components/Navbar';

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-stone-950">
      <Navbar />
      <main className="pt-16">{children}</main>
    </div>
  );
}