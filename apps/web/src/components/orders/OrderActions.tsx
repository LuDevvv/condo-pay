'use client';

import { useSubmitOrder, usePayOrder } from '../../hooks/useOrder';
import { Order, OrderStatus } from '../../domain/order';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';

interface Props {
    order: Order;
}

export const OrderActions = ({ order }: Props) => {
    const submitMut = useSubmitOrder();
    const payMut = usePayOrder();
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async () => {
        setError(null);
        try {
            await submitMut.mutateAsync(order.id);
        } catch (e: any) {
            setError(e.error || 'Failed to submit order');
        }
    };

    const handlePay = async () => {
        setError(null);
        try {
            // Logic for UepaPay token generation would be here (Client Side SDK)
            // For this MVP, we simulate a token
            const fakeToken = 'uepa_tok_' + Math.random().toString(36).substring(7);
            await payMut.mutateAsync({ id: order.id, token: fakeToken });
        } catch (e: any) {
            setError(e.error || 'Payment failed');
        }
    };

    const isProcessing = submitMut.isPending || payMut.isPending;

    return (
        <div className="flex flex-col gap-4 mt-6">
            {error && (
                <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md border border-red-200">
                    {error}
                </div>
            )}

            <div className="flex gap-3">
                {order.status === 'draft' && (
                    <button
                        onClick={handleSubmit}
                        disabled={isProcessing}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
                    >
                        {isProcessing && <Loader2 className="animate-spin h-4 w-4" />}
                        Submit Order
                    </button>
                )}

                {order.status === 'pending_payment' && (
                    <button
                        onClick={handlePay}
                        disabled={isProcessing}
                        className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
                    >
                        {isProcessing && <Loader2 className="animate-spin h-4 w-4" />}
                        Pay Order securely
                    </button>
                )}

                {order.status === 'paid' && (
                    <div className="text-green-600 font-medium flex items-center gap-2">
                        ✅ Order Paid Successfully
                    </div>
                )}
            </div>
        </div>
    );
};
