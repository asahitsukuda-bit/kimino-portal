'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export default function Navbar() {
  const { isAuthenticated, logout, user } = useAuth();

  if (!isAuthenticated) return null;

  return (
    <nav style={{
      padding: '1rem 2rem',
      background: 'rgba(255, 255, 255, 0.8)',
      backdropFilter: 'blur(10px)',
      borderBottom: '1px solid var(--card-border)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
      <div style={{ fontWeight: '800', fontSize: '1.5rem', letterSpacing: '-0.02em', flex: 1, textAlign: 'center' }}>
        <Link href="/" style={{
          textDecoration: 'none',
          background: 'linear-gradient(to right, var(--primary), var(--info))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          // Center hack
          position: 'absolute',
          left: '50%',
          transform: 'translateX(-50%)'
        }}>
          Kimino School Portal
        </Link>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <span style={{ fontSize: '0.8rem', color: 'var(--secondary)' }}>
          {user?.name}
        </span>
        <button onClick={logout} className="btn btn-secondary" style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem' }}>
          ログアウト
        </button>
      </div>
    </nav>
  );
}
