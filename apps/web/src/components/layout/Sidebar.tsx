'use client';

import {
    LayoutDashboard,
    Building2,
    Receipt,
    FileText,
    Settings,
    LogOut,
    X,
    Users
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const MENU_ITEMS = [
    { label: 'Resumen', icon: LayoutDashboard, href: '/dashboard' },
    { label: 'Apartamentos', icon: Users, href: '/dashboard/apartments' },
    { label: 'Cuotas', icon: FileText, href: '/dashboard/fees' },
];

export function Sidebar({ className }: { className?: string }) {
    const pathname = usePathname();

    const handleLogout = async () => {
        await fetch('/api/auth/logout', { method: 'POST' });
        window.location.href = '/login';
    };

    return (
        <aside className={cn("flex flex-col bg-neutral-950 h-full text-white border-r border-white/10 relative z-20", className)}>
            {/* Logo Section */}
            <div className="p-8 flex items-center gap-3 mb-4">
                <div className="w-8 h-8 flex items-center justify-center rounded bg-white/[0.08]">
                    <div className="w-3 h-3 bg-white rotate-45" />
                </div>
                <span className="font-bold text-sm tracking-[0.2em] uppercase">Condopay</span>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto px-6 space-y-2">
                {MENU_ITEMS.map((item) => {
                    const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-4 px-4 py-3.5 rounded-md text-[11px] font-bold tracking-[0.15em] uppercase transition-all duration-200",
                                isActive
                                    ? "bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.1)]"
                                    : "text-neutral-500 hover:text-white hover:bg-white/5"
                            )}
                        >
                            <item.icon className={cn("h-4 w-4", isActive ? "text-black" : "text-neutral-500 group-hover:text-white")} />
                            {item.label}
                        </Link>
                    )
                })}
            </nav>

            {/* Logout Footer */}
            <div className="p-8 mt-auto">
                <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 text-[11px] font-bold tracking-[0.15em] uppercase text-neutral-500 hover:text-white transition-colors group"
                >
                    <LogOut className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    Cerrar Sesión
                </button>
            </div>
        </aside>
    );
}

export function MobileSidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 lg:hidden">
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
            <div className="fixed inset-y-0 left-0 w-72 bg-neutral-950 shadow-2xl animate-in slide-in-from-left duration-300">
                <div className="flex justify-end p-4">
                    <button onClick={onClose} className="p-2 text-neutral-400 hover:text-white">
                        <X className="h-6 w-6" />
                    </button>
                </div>
                <Sidebar className="border-none h-[calc(100vh-60px)]" />
            </div>
        </div>
    );
}
