import { WorkflowEngine } from '@condo/shared';
import { Quota, PaymentStatus } from '../entities/quota';

export type QuotaEvent = 'PAY' | 'OVERDUE' | 'CANCEL';

export const quotaWorkflow = new WorkflowEngine<PaymentStatus, QuotaEvent, Quota>([
    {
        from: ['pending', 'overdue'],
        to: 'paid',
        event: 'PAY',
        guards: [(quota: Quota) => quota.amount > 0]
    },
    {
        from: ['pending'],
        to: 'overdue',
        event: 'OVERDUE'
    },
    {
        from: ['pending', 'overdue'],
        to: 'cancelled',
        event: 'CANCEL'
    }
]);
