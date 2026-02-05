'use client';

import { Menu } from 'lucide-react';
import { usePathname } from 'next/navigation';

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
    '/dashboard': { title: 'Resumen Financiero', subtitle: 'Vista general del estado del condominio' },
    '/dashboard/apartments': { title: 'Gestión de Apartamentos', subtitle: 'Directorio de residentes y estados de cuenta' },
    '/dashboard/fees': { title: 'Gestión de Cuotas', subtitle: 'Administre las cuotas pendientes y realizadas' },
    '/dashboard/settings': { title: 'Configuración', subtitle: 'Preferencias del sistema' },
};

export function Header({ onMenuClick }: { onMenuClick: () => void }) {
    const pathname = usePathname();
    const currentInfo = PAGE_TITLES[pathname] || { title: 'Dashboard', subtitle: '' };

    return (
        <header className="h-24 bg-transparent px-8 flex items-center justify-between w-full relative z-10">
            {/* Mobile Menu Button - Left */}
            <div className="flex items-center gap-4 lg:hidden">
                <button
                    onClick={onMenuClick}
                    className="p-2 -ml-2 text-white/70 hover:text-white"
                >
                    <Menu className="h-6 w-6" />
                </button>
            </div>

            {/* Page Title & Breadcrumb - Left (Desktop) */}
            <div className="hidden lg:block">
                <h1 className="text-2xl font-sans text-white mb-1">{currentInfo.title}</h1>
                <p className="text-[10px] uppercase tracking-[0.15em] text-neutral-500 font-bold">
                    {currentInfo.subtitle}
                </p>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-8">

                {/* User Profile */}
                <div className="flex items-center gap-4 cursor-pointer group">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-medium text-white group-hover:text-white/90 transition-colors">Administrador</p>
                        <p className="text-[10px] uppercase tracking-wider text-neutral-500">Super Admin</p>
                    </div>
                    <div className="h-10 w-10 bg-neutral-800 rounded-full flex items-center justify-center border border-white/10 overflow-hidden relative">
                        {/* App Logo as Avatar */}
                        <div className="w-5 h-5 flex items-center justify-center">
                            <div className="w-3 h-3 bg-white rotate-45" />
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}
