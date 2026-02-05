import { OrderStatus } from '../../domain/order';

const styles: Record<OrderStatus, string> = {
    draft: 'bg-gray-100 text-gray-700 border-gray-200',
    pending_payment: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    paid: 'bg-green-50 text-green-700 border-green-200',
    cancelled: 'bg-red-50 text-red-700 border-red-200',
    refunded: 'bg-purple-50 text-purple-700 border-purple-200',
};

export const OrderStatusBadge = ({ status }: { status: OrderStatus }) => {
    return (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status]}`}>
            {status.replace('_', ' ').toUpperCase()}
        </span>
    );
};
