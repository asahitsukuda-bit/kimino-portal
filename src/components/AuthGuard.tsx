'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
    const { user, isAuthenticated } = useAuth();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        if (!isAuthenticated && pathname !== '/login') {
            router.push('/login');
        }
    }, [isAuthenticated, pathname, router]);

    if (!isAuthenticated && pathname !== '/login') {
        return null;
    }

    // Role Access Control
    if (user && user.role === 'instructor') {
        const restricted = [
            '/settings/users',
            '/settings/students',
            '/admin/cost',
            '/admin/alerts'
        ];
        if (restricted.includes(pathname)) {
            return (
                <div style={{ padding: '2rem', textAlign: 'center' }}>
                    <h2>アクセス権限がありません</h2>
                    <button onClick={() => router.push('/')} className="btn btn-primary" style={{ marginTop: '1rem' }}>ホームへ戻る</button>
                </div>
            );
        }
    }

    return <>{children}</>;
}
