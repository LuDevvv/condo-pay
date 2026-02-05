'use client';

import { useState } from 'react';
import { Sidebar, MobileSidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="flex h-screen bg-black font-sans overflow-hidden selection:bg-white/20">
            {/* Desktop Sidebar */}
            <div className="hidden lg:flex w-72 flex-col fixed inset-y-0 z-30">
                <Sidebar />
            </div>

            {/* Mobile Sidebar */}
            <MobileSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col lg:pl-72 h-full w-full relative">
                {/* Decorative Grid Background - Global for dashboard content */}
                <div className="absolute inset-0 opacity-[0.03] pointer-events-none z-0"
                    style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}>
                </div>

                {/* Decorative ambient glow */}
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/[0.02] blur-[100px] pointer-events-none z-0 rounded-full translate-x-1/2 -translate-y-1/2" />

                <Header onMenuClick={() => setSidebarOpen(true)} />

                <main className="flex-1 overflow-y-auto px-8 pb-8 relative z-10 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                    <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-500 slide-in-from-bottom-2">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
