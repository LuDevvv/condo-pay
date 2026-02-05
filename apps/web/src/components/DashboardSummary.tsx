'use client';

import { useMemo } from 'react';
import { useApartments } from '@/hooks/useApartments';
import type { Fee } from '@/domain/fee';

interface DashboardMetrics {
    totalFees: number;
    totalAmount: number;
    paidAmount: number;
    pendingAmount: number;
    overdueAmount: number;
    collectionRate: number;
}

interface DashboardSummaryProps {
    fees: Fee[];
}

export function DashboardSummary({ fees }: DashboardSummaryProps) {
    const { data: apartments } = useApartments();

    const metrics = useMemo((): DashboardMetrics => {
        const totalFees = fees.length;
        const totalAmount = fees.reduce((sum, fee) => sum + fee.amount, 0);
        const paidAmount = fees
            .filter(f => f.status === 'paid')
            .reduce((sum, fee) => sum + fee.amount, 0);
        const pendingAmount = fees
            .filter(f => f.status === 'pending')
            .reduce((sum, fee) => sum + fee.amount, 0);
        const overdueAmount = fees
            .filter(f => f.status === 'overdue')
            .reduce((sum, fee) => sum + fee.amount, 0);
        const collectionRate = totalAmount > 0 ? (paidAmount / totalAmount) * 100 : 0;

        return {
            totalFees,
            totalAmount,
            paidAmount,
            pendingAmount,
            overdueAmount,
            collectionRate,
        };
    }, [fees]);

    const cards = [
        {
            label: 'Total Apartamentos',
            value: apartments?.length || 0,
            color: 'blue',
        },
        {
            label: 'Total Cuotas',
            value: metrics.totalFees,
            color: 'purple',
        },
        {
            label: 'Total a Cobrar',
            value: `$${(metrics.totalAmount / 100).toFixed(2)}`,
            color: 'gray',
        },
        {
            label: 'Total Cobrado',
            value: `$${(metrics.paidAmount / 100).toFixed(2)}`,
            color: 'green',
        },
        {
            label: 'Pendiente',
            value: `$${(metrics.pendingAmount / 100).toFixed(2)}`,
            color: 'yellow',
        },
        {
            label: 'Tasa de Cobranza',
            value: `${metrics.collectionRate.toFixed(1)}%`,
            color: metrics.collectionRate >= 80 ? 'green' : metrics.collectionRate >= 50 ? 'yellow' : 'red',
        },
    ];

    const colorClasses = {
        blue: 'bg-blue-50 border-blue-200',
        purple: 'bg-purple-50 border-purple-200',
        gray: 'bg-gray-50 border-gray-200',
        green: 'bg-green-50 border-green-200',
        yellow: 'bg-yellow-50 border-yellow-200',
        red: 'bg-red-50 border-red-200',
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {cards.map((card) => (
                <div
                    key={card.label}
                    className={`p-6 rounded-lg border-2 ${colorClasses[card.color as keyof typeof colorClasses]}`}
                >
                    <div className="text-sm font-medium text-gray-600 mb-1">
                        {card.label}
                    </div>
                    <div className="text-2xl font-bold text-gray-900">
                        {card.value}
                    </div>
                </div>
            ))}
        </div>
    );
}
