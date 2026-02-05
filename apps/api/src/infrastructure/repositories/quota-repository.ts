import { eq } from 'drizzle-orm';
import { DbClient, quotas } from '@condo/db';
import { IQuotaRepository } from '../../domain/interfaces/quota-repository';
import { Quota, PaymentStatus } from '../../domain/entities/quota';

export class DrizzleQuotaRepository implements IQuotaRepository {
    constructor(private db: DbClient) { }

    private mapToDomain(r: typeof quotas.$inferSelect): Quota {
        return {
            id: r.id,
            apartmentId: r.apartmentId!,
            month: r.month.substring(0, 7), // Ensure YYYY-MM
            amount: r.amount,
            status: r.status as PaymentStatus,
            dueDate: r.dueDate,
            createdAt: r.createdAt || undefined
        };
    }

    async findById(id: string): Promise<Quota | null> {
        const result = await this.db.select().from(quotas).where(eq(quotas.id, id)).limit(1);
        if (result.length === 0) return null;
        return this.mapToDomain(result[0]);
    }

    async findByApartmentId(apartmentId: string): Promise<Quota[]> {
        const results = await this.db.select().from(quotas).where(eq(quotas.apartmentId, apartmentId));
        return results.map(r => this.mapToDomain(r));
    }

    async create(quota: Quota): Promise<void> {
        // Ensure month is YYYY-MM-DD for Postgres date column
        const monthDate = quota.month.length === 7 ? `${quota.month}-01` : quota.month;

        await this.db.insert(quotas).values({
            id: quota.id,
            apartmentId: quota.apartmentId,
            month: monthDate,
            amount: quota.amount,
            status: quota.status,
            dueDate: quota.dueDate,
        });
    }

    async save(quota: Quota): Promise<void> {
        await this.db.update(quotas)
            .set({
                status: quota.status,
                amount: quota.amount,
                dueDate: quota.dueDate,
            })
            .where(eq(quotas.id, quota.id));
    }
}
