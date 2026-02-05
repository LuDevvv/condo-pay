import { WorkflowEngine } from '@condo/shared';
import { Order, OrderStatus } from '../entities/order';

export type OrderEvent = 'SUBMIT' | 'PAY' | 'CANCEL' | 'REFUND';

export const orderWorkflow = new WorkflowEngine<OrderStatus, OrderEvent, Order>([
    {
        from: [OrderStatus.DRAFT],
        to: OrderStatus.PENDING_PAYMENT,
        event: 'SUBMIT',
        guards: [(order: Order) => order.amount > 0]
    },
    {
        from: [OrderStatus.PENDING_PAYMENT],
        to: OrderStatus.PAID,
        event: 'PAY',
        guards: [
            (order: Order) => order.status !== OrderStatus.PAID,
            (order: Order) => order.amount < 1000000
        ]
    },
    {
        from: [OrderStatus.DRAFT, OrderStatus.PENDING_PAYMENT],
        to: OrderStatus.CANCELLED,
        event: 'CANCEL'
    }
]);
