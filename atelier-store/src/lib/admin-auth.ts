import { auth } from '@/lib/auth';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

export interface AdminSession {
  user: {
    id: string;
    name: string | null;
    email: string;
    role: string;
    image: string | null;
  };
  session: {
    id: string;
    expiresAt: Date;
    token: string;
  };
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return null;
  }

  const userRole = (session.user as any).role || 'customer';
  if (userRole !== 'admin') {
    return null;
  }

  return {
    user: {
      id: session.user.id,
      name: session.user.name ?? null,
      email: session.user.email,
      role: userRole,
      image: session.user.image ?? null,
    },
    session: {
      id: session.session.id,
      expiresAt: session.session.expiresAt,
      token: session.session.token,
    },
  };
}

export async function requireAdminSession(): Promise<AdminSession> {
  const adminSession = await getAdminSession();
  if (!adminSession) {
    redirect('/sign-in');
  }
  return adminSession;
}

export async function verifyAdminRole(request: Request): Promise<{ user: AdminSession['user']; isAdmin: boolean }> {
  const session = await auth.api.getSession({ headers: request.headers });

  if (!session?.user) {
    return { user: null as any, isAdmin: false };
  }

  const userRole = (session.user as any).role || 'customer';
  const isAdmin = userRole === 'admin';

  return {
    user: {
      id: session.user.id,
      name: session.user.name ?? null,
      email: session.user.email,
      role: userRole,
      image: session.user.image ?? null,
    },
    isAdmin,
  };
}

export function createAdminErrorResponse(status: 401 | 403, message: string) {
  return Response.json({ error: message }, { status });
}