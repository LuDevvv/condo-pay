import { eq } from 'drizzle-orm';
import { DbClient, payments } from '@condo/db';
import { IPaymentRepository } from '../../domain/interfaces/payment-repository';
import { Payment, PaymentMethod } from '../../domain/entities/payment';

export class DrizzlePaymentRepository implements IPaymentRepository {
    constructor(private db: DbClient) { }

    async findById(id: string): Promise<Payment | null> {
        const result = await this.db.select().from(payments).where(eq(payments.id, id)).limit(1);
        if (result.length === 0) return null;

        const r = result[0];
        return {
            id: r.id,
            quotaId: r.quotaId!,
            amount: r.amount,
            method: r.method as PaymentMethod,
            externalTransactionId: r.externalTransactionId,
            voucherUrl: r.voucherUrl,
            voucherUploadedAt: r.voucherUploadedAt,
            confirmedAt: r.confirmedAt,
            createdAt: r.createdAt || undefined
        };
    }

    async findByQuotaId(quotaId: string): Promise<Payment[]> {
        const results = await this.db.select().from(payments).where(eq(payments.quotaId, quotaId));
        return results.map(r => ({
            id: r.id,
            quotaId: r.quotaId!,
            amount: r.amount,
            method: r.method as PaymentMethod,
            externalTransactionId: r.externalTransactionId,
            voucherUrl: r.voucherUrl,
            voucherUploadedAt: r.voucherUploadedAt,
            confirmedAt: r.confirmedAt,
            createdAt: r.createdAt || undefined
        }));
    }

    async create(payment: Payment): Promise<void> {
        await this.db.insert(payments).values({
            id: payment.id,
            quotaId: payment.quotaId,
            amount: payment.amount,
            method: payment.method,
            externalTransactionId: payment.externalTransactionId,
            voucherUrl: payment.voucherUrl,
            voucherUploadedAt: payment.voucherUploadedAt,
            confirmedAt: payment.confirmedAt,
        });
    }

    async save(payment: Payment): Promise<void> {
        await this.db.update(payments)
            .set({
                externalTransactionId: payment.externalTransactionId,
                voucherUrl: payment.voucherUrl,
                voucherUploadedAt: payment.voucherUploadedAt,
                confirmedAt: payment.confirmedAt,
            })
            .where(eq(payments.id, payment.id));
    }
}
