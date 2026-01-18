'use client';

import { AppProvider } from "@/context/AppContext";
import { AuthProvider } from "@/context/AuthContext";
import AuthGuard from "@/components/AuthGuard";

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <AuthProvider>
            <AuthGuard>
                <AppProvider>
                    {children}
                </AppProvider>
            </AuthGuard>
        </AuthProvider>
    );
}
