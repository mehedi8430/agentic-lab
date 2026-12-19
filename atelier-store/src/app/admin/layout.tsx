import { requireAdminSession } from '@/lib/admin-auth';
import { AdminSidebar } from './_components/admin-sidebar';

export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdminSession();

  return (
    <div className="min-h-screen bg-cream">
      <AdminSidebar />
      <main className="lg:pl-64 pt-16 md:pt-20">
        <div className="container container--2xl px-6 py-8 md:py-12">
          {children}
        </div>
      </main>
    </div>
  );
}