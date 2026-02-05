import { Order } from '../entities/order';

export interface IOrderRepository {
    findById(id: string): Promise<Order | null>;
    save(order: Order): Promise<void>;
    create(order: Order): Promise<void>;
}
