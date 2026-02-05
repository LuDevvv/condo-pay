import { IOrderRepository } from '../../domain/interfaces/order-repository';
import { orderWorkflow } from '../../domain/workflows/order-workflow';
import { OrderStatus } from '../../domain/entities/order';

export class SubmitOrderUseCase {
    constructor(private orderRepo: IOrderRepository) { }

    async execute(orderId: string): Promise<void> {
        const order = await this.orderRepo.findById(orderId);
        if (!order) throw new Error('Order not found');

        await orderWorkflow.assertTransition(order.status, OrderStatus.PENDING_PAYMENT, order);

        order.status = OrderStatus.PENDING_PAYMENT;
        order.updatedAt = new Date();

        await this.orderRepo.save(order);
    }
}
