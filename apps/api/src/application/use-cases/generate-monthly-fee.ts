import { IQuotaRepository } from '../../domain/interfaces/quota-repository';
import { IApartmentRepository } from '../../domain/interfaces/apartment-repository';
import { Quota } from '../../domain/entities/quota';

interface GenerateFeeData {
    apartmentId: string;
    month: string; // YYYY-MM
    amount: number; // In cents
    dueDate: Date;
}

export class GenerateMonthlyFeeUseCase {
    constructor(
        private quotaRepo: IQuotaRepository,
        private apartmentRepo: IApartmentRepository
    ) { }

    async execute(data: GenerateFeeData): Promise<Quota> {
        // Validate apartment exists
        const apartment = await this.apartmentRepo.findById(data.apartmentId);
        if (!apartment) throw new Error('Apartment not found');

        // Check for duplicate
        const existing = await this.quotaRepo.findByApartmentId(data.apartmentId);
        const duplicate = existing.find(q => q.month === data.month);
        if (duplicate) {
            throw new Error(`Fee for ${data.month} already exists for apartment ${data.apartmentId}`);
        }

        const fee: Quota = {
            id: crypto.randomUUID(),
            apartmentId: data.apartmentId,
            month: data.month,
            amount: data.amount,
            status: 'pending',
            dueDate: data.dueDate,
            createdAt: new Date(),
        };

        await this.quotaRepo.create(fee);
        return fee;
    }
}
