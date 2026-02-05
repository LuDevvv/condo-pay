import { useState } from 'react';
import type { Fee } from '@/domain/fee';
import { usePayFee } from '@/hooks/useFees';
import { handleApiError } from '@/lib/api-client';
import { FileText, Send, CreditCard, Bell } from 'lucide-react';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"

interface FeeActionsProps {
    fee: Fee;
}

export function FeeActions({ fee }: FeeActionsProps) {
    const [error, setError] = useState<string | null>(null);
    const payFeeMutation = usePayFee();

    const handleSendPaymentLink = () => {
        alert(`Payment link would be sent to apartment ${fee.apartmentId}`);
    };

    const handleSimulatePayment = async () => {
        setError(null);
        try {
            await payFeeMutation.mutateAsync({
                feeId: fee.id,
                dto: {
                    token: 'test_token',
                    method: 'card',
                },
            });
        } catch (e) {
            setError(handleApiError(e));
        }
    };

    const handleViewReceipt = () => {
        alert('Receipt viewer would open here');
    };

    if (fee.status === 'paid') {
        return (
            <button
                onClick={handleViewReceipt}
                className="text-[10px] font-bold uppercase tracking-wider text-white/70 hover:text-white flex items-center gap-1 ml-auto"
            >
                <FileText className="h-3 w-3" />
                Recibo
            </button>
        );
    }

    if (fee.status === 'pending') {
        return (
            <div className="flex items-center gap-2 justify-end">
                <TooltipProvider>
                    <Tooltip delayDuration={300}>
                        <TooltipTrigger asChild>
                            <button
                                onClick={handleSendPaymentLink}
                                className="p-1.5 text-neutral-400 hover:text-white hover:bg-white/10 rounded transition-colors"
                            >
                                <Send className="h-3.5 w-3.5" />
                            </button>
                        </TooltipTrigger>
                        <TooltipContent className="bg-neutral-900 border-white/10 text-white text-xs">
                            <p>Enviar Link</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>

                <TooltipProvider>
                    <Tooltip delayDuration={300}>
                        <TooltipTrigger asChild>
                            <button
                                onClick={handleSimulatePayment}
                                disabled={payFeeMutation.isPending}
                                className="p-1.5 text-neutral-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded transition-colors disabled:opacity-50"
                            >
                                <CreditCard className="h-3.5 w-3.5" />
                            </button>
                        </TooltipTrigger>
                        <TooltipContent className="bg-neutral-900 border-white/10 text-white text-xs">
                            <p>Simular Pago</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            </div>
        );
    }

    if (fee.status === 'overdue') {
        return (
            <div className="flex items-center gap-2 justify-end">
                <TooltipProvider>
                    <Tooltip delayDuration={300}>
                        <TooltipTrigger asChild>
                            <button
                                onClick={() => alert('Reminder would be sent')}
                                className="text-[10px] font-bold uppercase tracking-wider text-rose-500 hover:text-rose-400 flex items-center gap-1"
                            >
                                <Bell className="h-3 w-3" />
                                Reclamar
                            </button>
                        </TooltipTrigger>
                        <TooltipContent className="bg-neutral-900 border-white/10 text-white text-xs">
                            <p>Enviar Recordatorio</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            </div>
        );
    }

    return null;
}
