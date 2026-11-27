'use client';
// Wraps every customer page: anyone who isn't logged in as a customer is sent to /login (AUTH-1).
import { useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { getSessionAction } from '../auth-actions';

export default function CustomerLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    getSessionAction().then(user => {
      if (user && user.role === 'customer') setAllowed(true);
      else router.replace('/login');
    });
  }, [router]);

  if (!allowed) return <main className="flex-1 bg-slate-100" />;
  return <>{children}</>;
}
