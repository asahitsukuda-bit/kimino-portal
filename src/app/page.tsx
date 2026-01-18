'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export default function Home() {
  const { user } = useAuth();

  const menus = [
    { title: '生徒予定', path: '/students', desc: '指導予定・振替・代行管理', color: 'from-blue-600 to-blue-400', role: ['admin', 'instructor'] },
    { title: '講師予定', path: '/instructors', desc: '業務シフト・勤怠確認', color: 'from-emerald-600 to-emerald-400', role: ['admin', 'instructor'] },
    { title: '全体日程', path: '/overall', desc: '校舎全体スケジュールの俯瞰', color: 'from-violet-600 to-violet-400', role: ['admin', 'instructor'] },
    { title: '生徒定期登録', path: '/settings/students', desc: '固定コマの登録・編集', color: 'from-amber-600 to-amber-400', role: ['admin'] },
    { title: '講師定期出勤', path: '/settings/instructors', desc: '出勤可能日時の設定', color: 'from-rose-600 to-rose-400', role: ['admin', 'instructor'] },
    { title: '生徒・講師登録', path: '/settings/users', desc: 'マスタデータの追加・編集', color: 'from-slate-600 to-slate-400', role: ['admin'] },
    { title: '人件費管理', path: '/admin/cost', desc: '講師ごとの人件費概算・管理', color: 'from-cyan-600 to-cyan-400', role: ['admin'] },
    { title: 'アラート管理', path: '/admin/alerts', desc: '未決定生徒・保留コマ一覧', color: 'from-red-600 to-red-400', role: ['admin'] },
  ];

  /*
   Instructor Rules:
   - 全体日程: 閲覧のみ -> Accessible
   - 生徒定期登録: 不可 -> Admin only
   - 生徒・講師登録: 不可 -> Admin only
   - 人件費管理: 不可 -> Admin only
   - アラート管理: 不可 -> Admin only
   - 講師定期出勤: 使える -> Accessible
  */

  const filteredMenus = menus.filter(item => {
    if (!item.role) return true;
    return item.role.includes(user?.role || '');
  });

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem'
    }}>
      <header style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <h1 style={{
          fontSize: '3.5rem',
          marginBottom: '0.5rem',
          background: 'linear-gradient(to right, #3b82f6, #06b6d4)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          letterSpacing: '-0.04em'
        }}>
          Kimino School Portal
        </h1>
        <div style={{ width: '60px', height: '4px', background: 'var(--primary)', margin: '1.5rem auto', borderRadius: '2px' }}></div>
        <p style={{ color: 'var(--secondary)' }}>
          {user ? `ようこそ、${user.name} さん` : 'ログインしてください'}
        </p>
      </header>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '2rem',
        maxWidth: '1100px',
        width: '100%'
      }}>
        {filteredMenus.map((menu) => (
          <Link key={menu.path} href={menu.path} style={{ textDecoration: 'none' }}>
            <div className="glass-panel" style={{
              padding: '2rem',
              height: '100%',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              position: 'relative',
              overflow: 'hidden',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              background: 'white'
            }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
                e.currentTarget.style.borderColor = 'var(--primary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                e.currentTarget.style.borderColor = 'var(--card-border)';
              }}
            >
              <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: '#1e293b' }}>{menu.title}</h2>
              <p style={{ color: 'var(--secondary)', fontSize: '0.9rem', lineHeight: '1.5' }}>{menu.desc}</p>

              <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                width: '100%',
                height: '3px',
                background: `linear-gradient(to right, var(--primary), var(--info))`,
                opacity: 0.8
              }} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
