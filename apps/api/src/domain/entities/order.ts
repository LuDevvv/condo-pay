export enum OrderStatus {
    DRAFT = 'draft',
    PENDING_PAYMENT = 'pending_payment',
    PAID = 'paid',
    CANCELLED = 'cancelled',
    REFUNDED = 'refunded',
}

export class Order {
    constructor(
        public readonly id: string,
        public readonly amount: number, // in cents
        public status: OrderStatus,
        public readonly customerId: string,
        public readonly description: string,
        public readonly createdAt: Date,
        public updatedAt: Date
    ) { }

    // Domain logic method - pure state change, but typically orchestrated by use case + engine
    markAsPaid() {
        this.status = OrderStatus.PAID;
        this.updatedAt = new Date();
    }

    markAsCancelled() {
        this.status = OrderStatus.CANCELLED;
        this.updatedAt = new Date();
    }
}
