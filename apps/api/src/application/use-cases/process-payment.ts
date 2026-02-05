import { IOrderRepository } from '../../domain/interfaces/order-repository';
import { IPaymentGateway } from '../../domain/interfaces/payment-gateway';
import { orderWorkflow } from '../../domain/workflows/order-workflow';
import { OrderStatus } from '../../domain/entities/order';

export class ProcessPaymentUseCase {
    constructor(
        private orderRepo: IOrderRepository,
        private paymentGateway: IPaymentGateway
    ) { }

    async execute(orderId: string, paymentToken: string): Promise<void> {
        // 1. Load State
        const order = await this.orderRepo.findById(orderId);
        if (!order) throw new Error('Order not found');

        // 2. Validate Transition (The Core Rule)
        // We want to go from [Current] to PAID
        // Wait, the workflow says PENDING_PAYMENT -> PAID via 'PAY'.
        // If we are in DRAFT, we might need to transition to PENDING_PAYMENT first.
        // For simplicity, let's assume the UI called 'submit' before 'pay', OR handle double jump if logic permits.
        // Here we'll be strict: Order must be PENDING_PAYMENT.

        // Explicit Validation using the engine
        await orderWorkflow.assertTransition(order.status, OrderStatus.PAID, order);

        // 3. Execute Side Effects (Payment SDK)
        const result = await this.paymentGateway.charge(order.amount, paymentToken);

        if (!result.success) {
            throw new Error('Payment failed');
        }

        // 4. Persist New State
        // Since we validated 'PAY', we now apply the state change.
        order.markAsPaid();
        await this.orderRepo.save(order);
    }
}
