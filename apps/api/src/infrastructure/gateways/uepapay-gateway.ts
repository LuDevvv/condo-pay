/**
 * This is the Infrastructure Wrapper for the proprietary SDK.
 * Domain layer does NOT import this. Only Application layer (via interface injection) or DI container knows it.
 */
import { IPaymentGateway, PaymentResult } from '../../domain/interfaces/payment-gateway';

// Simulated SDK import
// import { UepaPayClient } from 'uepapay-lite-sdk'; 

export class UepaPayGateway implements IPaymentGateway {
    private client: any; // In real life: UepaPayClient

    constructor(apiKey: string) {
        // this.client = new UepaPayClient(apiKey);
        this.client = { charge: async () => ({ id: 'tx_123', status: 'approved' }) }; // Mock
    }

    async charge(amount: number, token: string): Promise<PaymentResult> {
        try {
            // Simulate external usage
            const result = await this.client.charge({ amount, source: token });

            return {
                transactionId: result.id,
                success: result.status === 'approved',
                rawResponse: result
            };
        } catch (error) {
            // Log error internally, but rethrow a generic domain error or handle gracefully
            // IMPORTANT: Do NOT leak SDK types
            throw new Error('Payment gateway failed');
        }
    }

    async validate(transactionId: string): Promise<boolean> {
        return true;
    }
}
