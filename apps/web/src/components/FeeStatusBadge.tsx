import type { FeeStatus } from '@/domain/fee';

interface FeeStatusBadgeProps {
    status: FeeStatus;
}

const statusConfig: Record<FeeStatus, { label: string; className: string }> = {
    pending: {
        label: 'Pendiente',
        className: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    },
    paid: {
        label: 'Pagado',
        className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    },
    overdue: {
        label: 'Vencido',
        className: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
    },
    cancelled: {
        label: 'Cancelado',
        className: 'bg-white/5 text-neutral-400 border-white/10',
    },
};

export function FeeStatusBadge({ status }: FeeStatusBadgeProps) {
    const config = statusConfig[status];

    return (
        <span className={`inline-flex items-center px-3 py-1 rounded-[4px] text-[10px] font-bold uppercase tracking-wider border ${config.className}`}>
            {config.label}
        </span>
    );
}
