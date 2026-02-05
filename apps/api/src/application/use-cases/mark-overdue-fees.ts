import { IQuotaRepository } from '../../domain/interfaces/quota-repository';
import { quotaWorkflow } from '../../domain/workflows/quota-workflow';

export class MarkOverdueFeesUseCase {
    constructor(private quotaRepo: IQuotaRepository) { }

    async execute(): Promise<{ marked: number }> {
        const allApartments = []; // Would need to get all apartments or query quotas differently

        // For now, this is a placeholder - in production you'd want a dedicated query
        // like: quotaRepo.findPendingBeforeDate(new Date())

        // Simplified implementation:
        // This should be called via a cron job daily

        return { marked: 0 };

        // TODO: Implement proper query and workflow transition
        // const overdue = await quotaRepo.findPendingBeforeDate(new Date());
        // let count = 0;
        // for (const fee of overdue) {
        //     await quotaWorkflow.assertTransition(fee.status, 'overdue', fee);
        //     fee.status = 'overdue';
        //     await quotaRepo.save(fee);
        //     count++;
        // }
        // return { marked: count };
    }
}
