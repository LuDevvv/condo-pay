import { IQuotaRepository } from '../../domain/interfaces/quota-repository';
import { IPaymentRepository } from '../../domain/interfaces/payment-repository';
import { IApartmentRepository } from '../../domain/interfaces/apartment-repository';
import { IPaymentGateway } from '../../domain/interfaces/payment-gateway';
import { IEmailService } from '../../domain/interfaces/email-service';
import { quotaWorkflow } from '../../domain/workflows/quota-workflow';
import { Payment } from '../../domain/entities/payment';

export class PayQuotaUseCase {
    constructor(
        private quotaRepo: IQuotaRepository,
        private apartmentRepo: IApartmentRepository,
        private paymentRepo: IPaymentRepository,
        private paymentGateway: IPaymentGateway,
        private emailService: IEmailService
    ) { }

    async execute(quotaId: string, paymentData: { token: string; method: 'card' | 'transfer' | 'cash' }): Promise<Payment> {
        const quota = await this.quotaRepo.findById(quotaId);
        if (!quota) throw new Error('Quota not found');

        // Verify transition is valid (though for cards we might skip the 'paid' state until gateway confirms)
        await quotaWorkflow.assertTransition(quota.status, 'paid', quota);

        // Process with gateway if it's card
        let transactionId: string | undefined;
        if (paymentData.method === 'card') {
            const result = await this.paymentGateway.charge(quota.amount, paymentData.token);
            if (!result.success) throw new Error('Payment rejected by gateway');
            transactionId = result.transactionId;
        }

        // Create Payment record
        const payment: Payment = {
            id: crypto.randomUUID(),
            quotaId: quota.id,
            amount: quota.amount,
            method: paymentData.method,
            externalTransactionId: transactionId,
            confirmedAt: new Date(),
            createdAt: new Date(),
        };

        await this.paymentRepo.create(payment);

        // Update Quota status
        quota.status = 'paid';
        await this.quotaRepo.save(quota);

        // Send Email
        const apartment = await this.apartmentRepo.findById(quota.apartmentId);
        if (apartment?.residentEmail) {
            await this.emailService.sendPaymentReceipt(apartment.residentEmail, payment.amount);
        }

        return payment;
    }
}
