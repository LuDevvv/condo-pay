import { IQuotaRepository } from '../../domain/interfaces/quota-repository';
import { IApartmentRepository } from '../../domain/interfaces/apartment-repository';
import { Quota } from '../../domain/entities/quota';

export class RegisterQuotaUseCase {
    constructor(
        private quotaRepo: IQuotaRepository,
        private apartmentRepo: IApartmentRepository
    ) { }

    async execute(data: {
        apartmentId: string;
        month: string;
        amount: number;
        dueDate: Date;
    }): Promise<Quota> {
        const apartment = await this.apartmentRepo.findById(data.apartmentId);
        if (!apartment) throw new Error('Apartment not found');

        const quota: Quota = {
            id: crypto.randomUUID(),
            apartmentId: data.apartmentId,
            month: data.month,
            amount: data.amount,
            status: 'pending',
            dueDate: data.dueDate,
            createdAt: new Date(),
        };

        await this.quotaRepo.create(quota);
        return quota;
    }
}
