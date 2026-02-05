'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
    CheckCircle, CreditCard, Upload, Copy, ExternalLink,
    AlertCircle, FileText, ChevronRight, Square, CheckSquare,
    Loader2, Building, User, Receipt
} from 'lucide-react';
import { Button } from '@/components/ui/button'; // Reusing shadcn button
// import { Transaction } from '@/types'; 

// --- TYPES ---
interface Transaction {
    residentName: string;
    unit: string;
    invoices: Invoice[];
}

interface Invoice {
    id: string;
    description: string;
    month: string;
    amount: number;
    status: 'PENDING' | 'OVERDUE' | 'PAID';
    fee: number;
}

// --- CONSTANTS ---
const BANK_OPTIONS = [
    { id: 'popular', name: 'Banco Popular', type: 'Cuenta Corriente', number: '7894561230', rnc: '1-01-00567-9' },
    { id: 'bhd', name: 'Banco BHD', type: 'Cuenta de Ahorros', number: '0012345678', rnc: '1-01-00567-9' },
    { id: 'banreservas', name: 'Banreservas', type: 'Cuenta Corriente', number: '9988776655', rnc: '1-01-00567-9' }
];

// --- COMPONENT ---
export default function PublicPaymentPage({ params }: { params: { token: string } }) {
    const router = useRouter();
    const token = params.token;
    const fileInputRef = useRef<HTMLInputElement>(null);

    // State
    const [transaction, setTransaction] = useState<Transaction | null>(null);
    const [loading, setLoading] = useState(true);

    // Default method: TRANSFER (as requested)
    const [method, setMethod] = useState<'CARD' | 'TRANSFER'>('TRANSFER');
    const [selectedBank, setSelectedBank] = useState<typeof BANK_OPTIONS[0] | null>(BANK_OPTIONS[0]);

    const [processing, setProcessing] = useState(false);
    const [completed, setCompleted] = useState(false);
    const [selectedInvoices, setSelectedInvoices] = useState<string[]>([]);
    const [copiedField, setCopiedField] = useState<string | null>(null);
    const [uploadedFile, setUploadedFile] = useState<File | null>(null);

    // --- EFFECTS ---
    useEffect(() => {
        // [MOCK] Fetch transaction using token
        if (token) {
            setTimeout(() => {
                const mockTransaction: Transaction = {
                    residentName: 'María García',
                    unit: '102',
                    invoices: [
                        { id: 'inv-001', description: 'Cuota Mantenimiento', month: 'Junio 2026', amount: 2500.00, status: 'OVERDUE', fee: 150.00 },
                        { id: 'inv-002', description: 'Cuota Mantenimiento', month: 'Julio 2026', amount: 2500.00, status: 'PENDING', fee: 0 },
                        { id: 'inv-003', description: 'Reserva Salón Eventos', month: 'Julio 2026', amount: 1000.00, status: 'PENDING', fee: 0 },
                    ]
                };
                setTransaction(mockTransaction);
                setSelectedInvoices(mockTransaction.invoices.map(i => i.id)); // Default select all
                setLoading(false);
            }, 800);
        }
    }, [token]);

    // --- HANDLERS ---
    const toggleInvoice = (id: string) => {
        setSelectedInvoices(prev =>
            prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
        );
    };

    const toggleAll = () => {
        if (!transaction) return;
        if (selectedInvoices.length === transaction.invoices.length) {
            setSelectedInvoices([]);
        } else {
            setSelectedInvoices(transaction.invoices.map(i => i.id));
        }
    };

    const handleCopy = (text: string, field: string) => {
        navigator.clipboard.writeText(text);
        setCopiedField(field);
        setTimeout(() => setCopiedField(null), 2000);
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setUploadedFile(e.target.files[0]);
        }
    };

    const handlePayment = async () => {
        if (method === 'TRANSFER' && !uploadedFile) {
            alert('Por favor suba el comprobante de pago.');
            return;
        }

        setProcessing(true);
        // Simulate API call
        // TODO: Use real API: FeesApi.pay() or similar public endpoint
        setTimeout(() => {
            setProcessing(false);
            setCompleted(true);
        }, 2000);
    };

    // --- DERIVED STATE ---
    const selectedItems = transaction?.invoices.filter(i => selectedInvoices.includes(i.id)) || [];
    const subtotal = selectedItems.reduce((acc, curr) => acc + curr.amount + curr.fee, 0);
    const cardFee = method === 'CARD' ? subtotal * 0.02 : 0;
    const total = subtotal + cardFee;

    // --- RENDER ---
    if (loading) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-white animate-spin" />
            </div>
        );
    }

    if (!transaction) return null;

    if (completed) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center p-6 relative overflow-hidden font-sans">
                <div className="absolute inset-0 opacity-30 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at center, #111 0%, #000 80%)' }} />
                <div className="w-full max-w-md relative z-10 text-center animate-in fade-in zoom-in duration-500">
                    <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_40px_rgba(16,185,129,0.4)]">
                        <CheckCircle className="w-10 h-10 text-black" />
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-2">¡Pago Enviado!</h2>
                    <p className="text-neutral-400 mb-8 max-w-xs mx-auto text-sm leading-relaxed">
                        Hemos recibido su comprobante. Le notificaremos una vez sea validado por la administración.
                    </p>
                    <Button
                        onClick={() => window.close()}
                        className="w-full bg-white text-black hover:bg-neutral-200 font-bold tracking-widest uppercase h-12 rounded-full"
                    >
                        Cerrar
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black font-sans text-neutral-200 flex flex-col items-center">

            {/* Header / Brand */}
            <div className="w-full border-b border-white/10 bg-neutral-900/50 backdrop-blur-md sticky top-0 z-30">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-center relative">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 border border-white/20 flex items-center justify-center rounded-lg bg-white/5">
                            <div className="w-3 h-3 bg-white rotate-45" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm font-bold tracking-[0.1em] uppercase text-white leading-none">Condo</span>
                            <span className="text-sm font-light tracking-[0.1em] uppercase text-neutral-400 leading-none">Pay</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 p-4 sm:p-6 lg:p-10 pb-32">

                {/* Left Column: Summary */}
                <div className="lg:col-span-7 space-y-6">

                    {/* Resident Card */}
                    <div className="bg-neutral-900 border border-white/10 rounded-2xl p-6 sm:p-8 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-32 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 opacity-20 pointer-events-none" />

                        <div className="flex items-start justify-between relative">
                            <div>
                                <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mb-2">
                                    {transaction.residentName}
                                </h1>
                                <div className="flex items-center gap-3 text-neutral-400">
                                    <span className="flex items-center gap-1.5 text-sm bg-white/5 px-3 py-1 rounded-full border border-white/5">
                                        <Building className="w-3 h-3" />
                                        Unidad {transaction.unit}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Invoices List */}
                    <div className="bg-neutral-900 border border-white/10 rounded-2xl overflow-hidden">
                        <div className="p-5 border-b border-white/10 bg-neutral-900/50 flex flex-wrap items-center justify-between gap-4">
                            <h3 className="font-semibold text-white flex items-center gap-2">
                                <Receipt className="w-4 h-4 text-neutral-400" />
                                Detalle de Facturas
                            </h3>
                            <button onClick={toggleAll} className="text-xs font-bold uppercase tracking-wider text-emerald-400 hover:text-emerald-300 transition-colors">
                                {selectedInvoices.length === transaction.invoices.length ? 'Deseleccionar Todo' : 'Seleccionar Todo'}
                            </button>
                        </div>

                        <div className="divide-y divide-white/5">
                            {transaction.invoices.map((invoice) => {
                                const isSelected = selectedInvoices.includes(invoice.id);
                                return (
                                    <div
                                        key={invoice.id}
                                        onClick={() => toggleInvoice(invoice.id)}
                                        className={
                                            `p-5 sm:p-6 flex items-start gap-4 cursor-pointer transition-all duration-200 
                                            ${isSelected ? 'bg-white/[0.03] hover:bg-white/[0.05]' : 'hover:bg-white/[0.02] opacity-60 hover:opacity-100'}`
                                        }
                                    >
                                        <div className={`mt-1 ${isSelected ? 'text-emerald-500' : 'text-neutral-600'}`}>
                                            {isSelected ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5" />}
                                        </div>
                                        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
                                            <div className="flex flex-col">
                                                <span className={`font-medium ${isSelected ? 'text-white' : 'text-neutral-400'}`}>
                                                    {invoice.description}
                                                </span>
                                                <span className="text-xs text-neutral-500 uppercase tracking-wide mt-1">
                                                    {invoice.month}
                                                </span>
                                                {invoice.status === 'OVERDUE' && (
                                                    <span className="inline-flex items-center gap-1 mt-2 text-[10px] font-bold text-rose-400 uppercase tracking-widest">
                                                        <AlertCircle className="w-3 h-3" /> Vencido
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-left sm:text-right sm:self-center mt-2 sm:mt-0">
                                                <span className="font-mono text-lg text-white block">
                                                    ${invoice.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                </span>
                                                {invoice.fee > 0 && (
                                                    <span className="text-xs text-rose-400 block">
                                                        +${invoice.fee.toLocaleString('en-US', { minimumFractionDigits: 2 })} Mora
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Totals Section */}
                        <div className="p-6 bg-black/20 border-t border-white/10">
                            <div className="space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span className="text-neutral-500">Subtotal</span>
                                    <span className="text-white font-mono">${subtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                                </div>
                                {method === 'CARD' && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-neutral-500">Comisión (2%)</span>
                                        <span className="text-neutral-300 font-mono">+${cardFee.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                                    </div>
                                )}
                                <div className="flex justify-between items-end pt-4 border-t border-white/10 mt-2">
                                    <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Total a Pagar</span>
                                    <span className="text-3xl font-bold text-white tracking-tighter">
                                        ${total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Payment Method */}
                <div className="lg:col-span-5 space-y-6">

                    {/* Method Tabs */}
                    <div className="bg-neutral-900 p-1.5 rounded-xl border border-white/10 grid grid-cols-2 gap-1">
                        <button
                            onClick={() => setMethod('TRANSFER')}
                            className={`py-3 px-4 rounded-lg text-xs sm:text-sm font-bold uppercase tracking-wider transition-all
                            ${method === 'TRANSFER' ? 'bg-white text-black shadow-sm' : 'text-neutral-500 hover:text-white hover:bg-white/5'}`}
                        >
                            Transferencia
                        </button>
                        <button
                            onClick={() => setMethod('CARD')}
                            className={`py-3 px-4 rounded-lg text-xs sm:text-sm font-bold uppercase tracking-wider transition-all
                            ${method === 'CARD' ? 'bg-white text-black shadow-sm' : 'text-neutral-500 hover:text-white hover:bg-white/5'}`}
                        >
                            Tarjeta
                        </button>
                    </div>

                    <div className="bg-neutral-900 border border-white/10 rounded-2xl p-6 sm:p-8 animate-in slide-in-from-bottom-2 fade-in duration-300">
                        {method === 'CARD' ? (
                            <div className="text-center py-8">
                                <div className="w-16 h-16 bg-blue-600/20 rounded-full flex items-center justify-center mx-auto mb-6 text-blue-400 border border-blue-500/20">
                                    <CreditCard className="w-8 h-8" />
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2">Pago con Tarjeta</h3>
                                <p className="text-sm text-neutral-400 mb-8 max-w-xs mx-auto">
                                    Será redirigido a la pasarela segura de Azul. Aceptamos Visa y Mastercard.
                                </p>
                                <Button
                                    onClick={handlePayment}
                                    disabled={processing || selectedInvoices.length === 0}
                                    className="w-full bg-white text-black hover:bg-neutral-200 h-12 rounded-full font-bold uppercase tracking-widest"
                                >
                                    {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Pagar Ahora'}
                                </Button>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {/* Bank Selector */}
                                <div className="grid gap-2">
                                    <label className="text-xs font-bold text-neutral-500 uppercase tracking-widest">Banco Destino</label>
                                    {BANK_OPTIONS.map((bank) => (
                                        <button
                                            key={bank.id}
                                            onClick={() => setSelectedBank(bank)}
                                            className={`p-3 rounded-lg border text-left transition-all flex items-center gap-3
                                            ${selectedBank?.id === bank.id ? 'bg-white/10 border-white text-white' : 'bg-transparent border-white/5 text-neutral-500 hover:bg-white/5 hover:text-neutral-300'}`}
                                        >
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold uppercase ${selectedBank?.id === bank.id ? 'bg-white text-black' : 'bg-neutral-800'}`}>
                                                {bank.name.substring(0, 2)}
                                            </div>
                                            <span className="font-medium text-sm flex-1">{bank.name}</span>
                                            {selectedBank?.id === bank.id && <CheckCircle className="w-4 h-4" />}
                                        </button>
                                    ))}
                                </div>

                                {/* Bank Details */}
                                {selectedBank && (
                                    <div className="bg-black/40 rounded-xl p-4 border border-white/5 space-y-4">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="text-xs text-neutral-500 uppercase">Número de Cuenta</p>
                                                <p className="text-lg font-mono text-white mt-1">{selectedBank.number}</p>
                                                <p className="text-xs text-neutral-500 mt-1">{selectedBank.type}</p>
                                            </div>
                                            <button
                                                onClick={() => handleCopy(selectedBank.number, 'acc')}
                                                className="text-xs font-bold uppercase tracking-wider text-emerald-400 hover:text-emerald-300 transition-colors"
                                            >
                                                {copiedField === 'acc' ? 'Copiado!' : 'Copiar'}
                                            </button>
                                        </div>
                                        <div className="pt-3 border-t border-white/5">
                                            <p className="text-xs text-neutral-500 uppercase">RNC: <span className="text-neutral-300 font-mono ml-2">{selectedBank.rnc}</span></p>
                                        </div>
                                    </div>
                                )}

                                {/* Upload Section */}
                                <div className="space-y-3">
                                    <label className="text-xs font-bold text-neutral-500 uppercase tracking-widest">Comprobante</label>
                                    <div
                                        onClick={() => fileInputRef.current?.click()}
                                        className={`border border-dashed rounded-xl p-6 text-center cursor-pointer transition-all group
                                        ${uploadedFile ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-white/20 hover:bg-white/5 hover:border-white/40'}`}
                                    >
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handleFileSelect}
                                            accept="image/*,.pdf"
                                            className="hidden"
                                        />

                                        {uploadedFile ? (
                                            <div className="flex items-center justify-center gap-3 text-emerald-400">
                                                <FileText className="w-6 h-6" />
                                                <div className="text-left overflow-hidden">
                                                    <p className="text-sm font-medium truncate max-w-[200px]">{uploadedFile.name}</p>
                                                    <p className="text-xs opacity-70">Clic para cambiar</p>
                                                </div>
                                                <CheckCircle className="w-5 h-5 ml-2" />
                                            </div>
                                        ) : (
                                            <>
                                                <Upload className="w-6 h-6 text-neutral-500 group-hover:text-white mx-auto mb-3 transition-colors" />
                                                <p className="text-sm text-neutral-300 font-medium">Subir imagen o PDF</p>
                                                <p className="text-xs text-neutral-600 mt-1">Clic para seleccionar archivo</p>
                                            </>
                                        )}
                                    </div>
                                </div>

                                <Button
                                    onClick={handlePayment}
                                    disabled={processing || selectedInvoices.length === 0 || (!uploadedFile && method === 'TRANSFER')}
                                    className="w-full bg-white text-black hover:bg-neutral-200 h-12 rounded-full font-bold uppercase tracking-widest disabled:opacity-50"
                                >
                                    {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Confirmar Transferencia'}
                                </Button>
                            </div>
                        )}
                    </div>

                    <p className="text-center text-xs text-neutral-600 max-w-xs mx-auto">
                        Pagos seguros y encriptados. Si tiene dudas, contacte a la administración.
                    </p>
                </div>

            </main>
        </div>
    );
}
