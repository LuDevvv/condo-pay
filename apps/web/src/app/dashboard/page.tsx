'use client';

import { useState, useMemo } from 'react';
import { useApartments } from '@/hooks/useApartments';
import { useFeesForApartments } from '@/hooks/useFees';
import { FeesTable } from '@/components/FeesTable';
import { GenerateFeesModal } from '@/components/GenerateFeesModal';
import type { FeeWithApartment } from '@/domain/fee';
import { Wallet, AlertCircle, CheckCircle2, Clock, Plus, ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function DashboardPage() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { data: apartments, isLoading: loadingApartments } = useApartments();
    const feeQueries = useFeesForApartments(apartments);

    const allFees = useMemo((): FeeWithApartment[] => {
        if (!apartments) return [];
        const feesWithApartments: FeeWithApartment[] = [];

        feeQueries.forEach((query, index) => {
            if (query.data) {
                const apartment = apartments[index];
                if (apartment) {
                    query.data.forEach(fee => {
                        feesWithApartments.push({ ...fee, apartment: { id: apartment.id, number: apartment.number, block: apartment.block, residentName: apartment.residentName } });
                    });
                }
            }
        });
        return feesWithApartments;
    }, [feeQueries, apartments]);

    const metrics = useMemo(() => {
        const totalPending = allFees.filter(f => f.status === 'pending').reduce((acc, curr) => acc + curr.amount, 0);
        const totalPaid = allFees.filter(f => f.status === 'paid').reduce((acc, curr) => acc + curr.amount, 0);
        const totalOverdue = allFees.filter(f => f.status === 'overdue').reduce((acc, curr) => acc + curr.amount, 0);
        const countPending = allFees.filter(f => f.status === 'pending').length;

        return { totalPending, totalPaid, totalOverdue, countPending };
    }, [allFees]);

    const formatMoney = (amount: number) => {
        return new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP' }).format(amount / 100);
    };

    return (
        <div className="space-y-8">
            {/* Action Bar */}
            <div className="flex justify-end">
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="inline-flex items-center gap-2 bg-white text-black px-6 py-3 rounded-full text-[11px] font-bold uppercase tracking-[0.15em] hover:bg-neutral-200 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.1)] group"
                >
                    <Plus className="h-4 w-4" />
                    Generar Cuotas
                </button>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <MetricCard
                    title="Recaudado (Mes)"
                    value={formatMoney(metrics.totalPaid)}
                    icon={CheckCircle2}
                    trend="+12%"
                    trendPositive={true}
                    color="text-emerald-400"
                    glow="group-hover:shadow-[0_0_30px_-5px_rgba(52,211,153,0.3)]"
                />
                <MetricCard
                    title="Por Cobrar"
                    value={formatMoney(metrics.totalPending)}
                    icon={Clock}
                    color="text-amber-400"
                    glow="group-hover:shadow-[0_0_30px_-5px_rgba(251,191,36,0.3)]"
                />
                <MetricCard
                    title="Vencido (Mora)"
                    value={formatMoney(metrics.totalOverdue)}
                    icon={AlertCircle}
                    color="text-rose-400"
                    glow="group-hover:shadow-[0_0_30px_-5px_rgba(244,63,94,0.3)]"
                />
                <MetricCard
                    title="Cuotas Pendientes"
                    value={metrics.countPending.toString()}
                    icon={Wallet}
                    color="text-white"
                    glow="group-hover:shadow-[0_0_30px_-5px_rgba(255,255,255,0.1)]"
                />
            </div>

            {/* Recent Activity Section */}
            <div className="space-y-4">
                <div className="flex items-center justify-between px-2">
                    <h3 className="text-lg font-sans text-white">Actividad Reciente</h3>
                    <button className="text-[10px] uppercase tracking-[0.15em] font-bold text-neutral-500 hover:text-white flex items-center gap-2 group transition-colors">
                        Ver todo
                        <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </button>
                </div>

                <div className="bg-neutral-900/40 backdrop-blur-sm rounded-xl border border-white/5 overflow-hidden">
                    <FeesTable fees={allFees} loading={loadingApartments} />
                </div>
            </div>

            <GenerateFeesModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />
        </div>
    );
}

function MetricCard({ title, value, icon: Icon, trend, trendPositive, color, glow }: any) {
    return (
        <div className={cn(
            "group relative p-6 rounded-xl border border-white/5 bg-neutral-900/40 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-white/10",
            glow
        )}>
            {/* Icon Background */}
            <div className="absolute top-6 right-6 p-2 rounded-lg bg-white/[0.03] border border-white/5 opacity-50 group-hover:opacity-100 transition-opacity">
                <Icon className={cn("h-4 w-4 transition-colors", color)} />
            </div>

            <div className="space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-neutral-500 group-hover:text-neutral-400 transition-colors">{title}</p>
                <h4 className="text-3xl font-sans text-white tracking-tight">{value}</h4>
            </div>

            {trend && (
                <div className="mt-4 flex items-center gap-2">
                    <span className={cn(
                        "text-[10px] font-bold px-1.5 py-0.5 rounded border",
                        trendPositive
                            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                            : "bg-rose-500/10 border-rose-500/20 text-rose-400"
                    )}>
                        {trend}
                    </span>
                    <span className="text-[10px] text-neutral-600 uppercase tracking-wider">vs mes anterior</span>
                </div>
            )}
        </div>
    )
}
