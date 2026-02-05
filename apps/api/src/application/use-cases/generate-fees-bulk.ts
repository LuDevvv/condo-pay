import { IQuotaRepository } from '../../domain/interfaces/quota-repository';
import { IApartmentRepository } from '../../domain/interfaces/apartment-repository';
import { Quota } from '../../domain/entities/quota';

interface BulkFeeGenerationData {
    month: string; // YYYY-MM
    amount: number; // In cents
    dueDate: Date;
}

export class GenerateFeesForAllApartmentsUseCase {
    constructor(
        private quotaRepo: IQuotaRepository,
        private apartmentRepo: IApartmentRepository
    ) { }

    async execute(data: BulkFeeGenerationData): Promise<{
        generated: Quota[];
        skipped: string[]; // Apartment IDs that already have fee for this month
    }> {
        const apartments = await this.apartmentRepo.findAll();
        const generated: Quota[] = [];
        const skipped: string[] = [];

        for (const apartment of apartments) {
            // Check for duplicate
            const existing = await this.quotaRepo.findByApartmentId(apartment.id);
            const duplicate = existing.find(q => q.month === data.month);

            if (duplicate) {
                skipped.push(apartment.id);
                continue;
            }

            const fee: Quota = {
                id: crypto.randomUUID(),
                apartmentId: apartment.id,
                month: data.month,
                amount: data.amount,
                status: 'pending',
                dueDate: data.dueDate,
                createdAt: new Date(),
            };

            await this.quotaRepo.create(fee);
            generated.push(fee);
        }

        return { generated, skipped };
    }
}
