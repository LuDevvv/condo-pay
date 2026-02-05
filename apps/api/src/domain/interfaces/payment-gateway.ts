export interface PaymentResult {
    transactionId: string;
    success: boolean;
    rawResponse: any;
}

export interface IPaymentGateway {
    charge(amount: number, token: string): Promise<PaymentResult>;
    validate(transactionId: string): Promise<boolean>;
}
