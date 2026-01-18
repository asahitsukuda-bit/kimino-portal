'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { User, UserRole } from '@/types';
import { useRouter, usePathname } from 'next/navigation';

// Mock Users
const MOCK_USERS: Record<string, User & { password: string }> = {
    'admin': { id: 'u1', username: 'admin', password: 'password', role: 'admin', name: '管理者' },
    'teacher': { id: 'u2', username: 'teacher', password: 'password', role: 'instructor', name: '講師' },
};

interface AuthContextType {
    user: User | null;
    login: (username: string, pass: string) => boolean;
    logout: () => void;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const router = useRouter();

    // Simple persistence
    useEffect(() => {
        const saved = localStorage.getItem('ks_user');
        if (saved) {
            setUser(JSON.parse(saved));
        }
    }, []);

    const login = (username: string, pass: string) => {
        const target = MOCK_USERS[username];
        if (target && target.password === pass) {
            const { password, ...safeUser } = target;
            setUser(safeUser);
            localStorage.setItem('ks_user', JSON.stringify(safeUser));
            return true;
        }
        return false;
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('ks_user');
        router.push('/login');
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
