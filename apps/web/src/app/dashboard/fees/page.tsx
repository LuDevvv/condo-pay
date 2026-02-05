'use client';

import { useState } from 'react';
import { useFees } from '@/hooks/useFees';
import { GenerateFeesModal } from '@/components/GenerateFeesModal';
import { Button } from '@/components/ui/button';
import { Plus, CreditCard, CalendarDays, MoreVertical, Search, Filter, AlertCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function FeesPage() {
    const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const { data: fees, isLoading, isError } = useFees();

    const filteredFees = fees?.filter((fee: any) => {
        // Simple search filter
        const matchNumber = fee.apartment?.number?.toString().includes(searchTerm);
        const matchName = fee.apartment?.residentName?.toLowerCase().includes(searchTerm.toLowerCase());
        return matchNumber || matchName;
    });

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('es-DO', {
            style: 'currency',
            currency: 'DOP',
            minimumFractionDigits: 0
        }).format(amount / 100); // Assuming amount is in cents
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PAID': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
            case 'PENDING': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
            case 'OVERDUE': return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
            default: return 'bg-neutral-500/10 text-neutral-500 border-neutral-500/20';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'PAID': return 'Pagado';
            case 'PENDING': return 'Pendiente';
            case 'OVERDUE': return 'Vencido';
            default: return status;
        }
    };

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <Skeleton className="h-8 w-48 bg-white/5" />
                    <Skeleton className="h-10 w-40 bg-white/5" />
                </div>
                <div className="space-y-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <Skeleton key={i} className="h-16 w-full rounded-xl bg-white/5" />
                    ))}
                </div>
            </div>
        )
    }

    if (isError) {
        return (
            <div className="flex h-[50vh] flex-col items-center justify-center space-y-4 text-center">
                <div className="rounded-full bg-rose-500/10 p-4">
                    <AlertCircle className="h-8 w-8 text-rose-500" />
                </div>
                <h3 className="text-lg font-semibold text-white">Error al cargar cuotas</h3>
                <Button onClick={() => window.location.reload()} variant="outline" className="border-white/10 text-white hover:bg-white/5">
                    Reintentar
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-8 h-full flex flex-col">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Cuotas y Pagos</h1>
                    <p className="text-neutral-400 mt-1">Historial de cobros y estados de cuenta</p>
                </div>

                <div className="flex gap-3">
                    <Button
                        onClick={() => setIsGenerateModalOpen(true)}
                        className="bg-white text-black hover:bg-neutral-200 rounded-full px-6 font-medium shadow-[0_0_20px_rgba(255,255,255,0.1)] transition-all"
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Generar Cuotas
                    </Button>
                </div>
            </div>

            {/* Filters Bar */}
            <div className="flex gap-4 p-1">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
                    <Input
                        placeholder="Buscar por apartamento o residente..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 bg-neutral-900 border-white/10 text-white placeholder:text-neutral-600 focus:border-white/20 h-10 rounded-lg"
                    />
                </div>
                <Button variant="outline" className="border-white/10 text-neutral-400 hover:text-white hover:bg-white/5 h-10 px-4 rounded-lg hidden sm:flex">
                    <Filter className="mr-2 h-4 w-4" />
                    Filtros
                </Button>
            </div>

            {/* List */}
            <div className="flex-1 rounded-2xl border border-white/5 bg-neutral-900/50 backdrop-blur-sm overflow-hidden">
                {!filteredFees || filteredFees.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <div className="p-4 rounded-full bg-white/5 mb-4">
                            <CreditCard className="h-8 w-8 text-neutral-500" />
                        </div>
                        <p className="text-white font-medium">No se encontraron cuotas</p>
                        <p className="text-neutral-500 text-sm mt-1">Intente ajustar los filtros o genere nuevas cuotas.</p>
                    </div>
                ) : (
                    <table className="w-full text-left text-sm">
                        <thead className="bg-white/5 text-neutral-400 font-medium uppercase text-[11px] tracking-wider">
                            <tr>
                                <th className="px-6 py-4">Apartamento</th>
                                <th className="px-6 py-4">Mes</th>
                                <th className="px-6 py-4">Vencimiento</th>
                                <th className="px-6 py-4">Monto</th>
                                <th className="px-6 py-4 text-center">Estado</th>
                                <th className="px-6 py-4 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {filteredFees.map((fee: any) => (
                                <tr key={fee.id} className="hover:bg-white/[0.02] transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col">
                                            <span className="text-white font-mono font-medium">{fee.apartment?.number}</span>
                                            <span className="text-neutral-500 text-xs">{fee.apartment?.residentName || 'Sin residente'}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-neutral-300 capitalize">
                                        {fee.month ? format(new Date(fee.month + '-01'), 'MMMM yyyy', { locale: es }) : '-'}
                                    </td>
                                    <td className="px-6 py-4 text-neutral-400 font-mono text-xs">
                                        {fee.dueDate ? format(new Date(fee.dueDate), 'dd/MM/yyyy') : '-'}
                                    </td>
                                    <td className="px-6 py-4 text-white font-medium">
                                        {formatCurrency(fee.amount)}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <span className={cn("px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border", getStatusColor(fee.status))}>
                                            {getStatusLabel(fee.status)}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-neutral-500 hover:text-white hover:bg-white/10 rounded-full opacity-0 group-hover:opacity-100 transition-all">
                                            <MoreVertical className="h-4 w-4" />
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Modal */}
            <GenerateFeesModal
                isOpen={isGenerateModalOpen}
                onClose={() => setIsGenerateModalOpen(false)}
            />
        </div>
    );
}
