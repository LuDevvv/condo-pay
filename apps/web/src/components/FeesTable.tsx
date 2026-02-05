import { useMemo } from 'react';
import type { FeeWithApartment } from '@/domain/fee';
import { FeeStatusBadge } from './FeeStatusBadge';
import { FeeActions } from './FeeActions';
import { Skeleton } from '@/components/ui/skeleton';

interface FeesTableProps {
    fees: FeeWithApartment[];
    loading?: boolean;
}

export function FeesTable({ fees, loading }: FeesTableProps) {
    const sortedFees = useMemo(() => {
        return [...fees].sort((a, b) => {
            if (a.month !== b.month) {
                return b.month.localeCompare(a.month);
            }
            return a.apartmentId.localeCompare(b.apartmentId);
        });
    }, [fees]);

    if (loading) {
        return (
            <div className="w-full space-y-3 p-4">
                {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex items-center gap-4">
                        <Skeleton className="h-10 w-full bg-white/5" />
                    </div>
                ))}
            </div>
        );
    }

    if (fees.length === 0) {
        return (
            <div className="text-center py-20 text-neutral-500 text-sm tracking-wide">
                No hay cuotas registradas
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead>
                    <tr className="border-b border-white/5">
                        <th className="px-6 py-4 text-left text-[10px] font-bold text-neutral-500 uppercase tracking-[0.2em]">
                            Apartamento
                        </th>
                        <th className="px-6 py-4 text-left text-[10px] font-bold text-neutral-500 uppercase tracking-[0.2em]">
                            Mes
                        </th>
                        <th className="px-6 py-4 text-left text-[10px] font-bold text-neutral-500 uppercase tracking-[0.2em]">
                            Monto
                        </th>
                        <th className="px-6 py-4 text-left text-[10px] font-bold text-neutral-500 uppercase tracking-[0.2em]">
                            Vencimiento
                        </th>
                        <th className="px-6 py-4 text-left text-[10px] font-bold text-neutral-500 uppercase tracking-[0.2em]">
                            Estado
                        </th>
                        <th className="px-6 py-4 text-right text-[10px] font-bold text-neutral-500 uppercase tracking-[0.2em]">
                            Acciones
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                    {sortedFees.map((fee) => (
                        <tr key={fee.id} className="group hover:bg-white/[0.02] transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-white group-hover:text-white transition-colors">
                                    {fee.apartment?.number || fee.apartmentId}
                                </div>
                                {fee.apartment?.residentName && (
                                    <div className="text-xs text-neutral-500 mt-1">
                                        {fee.apartment.residentName}
                                    </div>
                                )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-400">
                                {new Date(fee.month + '-01').toLocaleDateString('es', {
                                    month: 'long',
                                    year: 'numeric'
                                }).replace(/^\w/, c => c.toUpperCase())}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                                ${(fee.amount / 100).toFixed(2)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">
                                {new Date(fee.dueDate).toLocaleDateString('es')}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <FeeStatusBadge status={fee.status} />
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right">
                                <FeeActions fee={fee} />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
