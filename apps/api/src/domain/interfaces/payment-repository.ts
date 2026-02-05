import { Payment } from '../entities/payment';

export interface IPaymentRepository {
    findById(id: string): Promise<Payment | null>;
    findByQuotaId(quotaId: string): Promise<Payment[]>;
    save(payment: Payment): Promise<void>;
    create(payment: Payment): Promise<void>;
}
