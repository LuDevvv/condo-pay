import { eq } from 'drizzle-orm';
import { DbClient, apartments } from '@condo/db';
import { IApartmentRepository } from '../../domain/interfaces/apartment-repository';
import { Apartment } from '../../domain/entities/apartment';

export class DrizzleApartmentRepository implements IApartmentRepository {
    constructor(private db: DbClient) { }

    async findById(id: string): Promise<Apartment | null> {
        const result = await this.db.select().from(apartments).where(eq(apartments.id, id)).limit(1);
        if (result.length === 0) return null;

        return {
            ...result[0],
            createdAt: result[0].createdAt || undefined
        };
    }

    async findAll(): Promise<Apartment[]> {
        const results = await this.db.select().from(apartments);
        return results.map(r => ({
            ...r,
            createdAt: r.createdAt || undefined
        }));
    }

    async save(apartment: Apartment): Promise<void> {
        await this.db.insert(apartments)
            .values({
                id: apartment.id,
                block: apartment.block,
                number: apartment.number,
                residentName: apartment.residentName,
                residentEmail: apartment.residentEmail,
            })
            .onConflictDoUpdate({
                target: apartments.id,
                set: {
                    block: apartment.block,
                    number: apartment.number,
                    residentName: apartment.residentName,
                    residentEmail: apartment.residentEmail,
                }
            });
    }

    async delete(id: string): Promise<void> {
        await this.db.delete(apartments).where(eq(apartments.id, id));
    }
}
