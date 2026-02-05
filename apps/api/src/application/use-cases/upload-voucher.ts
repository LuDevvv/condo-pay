import { IPaymentRepository } from '../../domain/interfaces/payment-repository';
import { IStorageService } from '../../domain/interfaces/storage-service';
import { Payment } from '../../domain/entities/payment';

export class UploadVoucherUseCase {
    constructor(
        private paymentRepo: IPaymentRepository,
        private storageService: IStorageService
    ) { }

    async execute(paymentId: string, file: { data: Uint8Array; type: string }): Promise<void> {
        const payment = await this.paymentRepo.findById(paymentId);
        if (!payment) throw new Error('Payment not found');

        const key = `vouchers/${paymentId}-${Date.now()}`;
        await this.storageService.upload(key, file.data, file.type);

        payment.voucherUrl = key;
        payment.voucherUploadedAt = new Date();

        await this.paymentRepo.save(payment);
    }
}
