import { IOrderRepository } from '../../domain/interfaces/order-repository';
import { Order, OrderStatus } from '../../domain/entities/order';

// In-memory implementation for now (Real one would use Drizzle/Neon)
export class InMemoryOrderRepository implements IOrderRepository {
    private orders: Map<string, Order> = new Map();

    async findById(id: string): Promise<Order | null> {
        return this.orders.get(id) || null;
    }

    async save(order: Order): Promise<void> {
        this.orders.set(order.id, order);
    }

    async create(order: Order): Promise<void> {
        this.orders.set(order.id, order);
    }
}
