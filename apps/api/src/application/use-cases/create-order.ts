import { Order, OrderStatus } from '../../domain/entities/order';
import { IOrderRepository } from '../../domain/interfaces/order-repository';
import { orderWorkflow } from '../../domain/workflows/order-workflow';

export class CreateOrderUseCase {
    constructor(private orderRepo: IOrderRepository) { }

    async execute(data: { customerId: string; amount: number; description: string }): Promise<Order> {
        const id = crypto.randomUUID();
        const order = new Order(
            id,
            data.amount,
            OrderStatus.DRAFT,
            data.customerId,
            data.description,
            new Date(),
            new Date()
        );

        // Initial Validation (Implicit transition to DRAFT or SUBMIT)
        // Actually, usually we start at Draft. To submit, we might check constraints.
        // Let's assume we create it in DRAFT state first.

        // Check if we can technically enter Pending Payment immediately? 
        // Workflow says Draft -> PendingPayment via SUBMIT.
        // So let's create in DRAFT.

        await this.orderRepo.create(order);
        return order;
    }
}
