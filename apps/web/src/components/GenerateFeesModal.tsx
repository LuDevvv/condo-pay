'use client';

import { useState } from 'react';
import { useGenerateBulkFees } from '@/hooks/useFees';
import { Loader2, AlertCircle, Calendar as CalendarIcon, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { format } from "date-fns"
import { es } from "date-fns/locale"

import { cn } from "@/lib/utils"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
    DialogClose
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Calendar } from "@/components/ui/calendar"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"

interface Props {
    isOpen: boolean;
    onClose: () => void;
}

export function GenerateFeesModal({ isOpen, onClose }: Props) {
    const [month, setMonthValue] = useState(''); // Stores "yyyy-MM"
    const [amountDisplay, setAmountDisplay] = useState('5,000');
    const [dueDate, setDueDate] = useState<Date | undefined>(new Date());

    const generateMutation = useGenerateBulkFees();

    const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const selectedValue = e.target.value;
        const [year, monthIndex] = selectedValue.split('-').map(Number);

        // Month logic: 0-indexed in Date.
        const newDueDate = new Date(year, monthIndex, 0, 12, 0, 0);

        setMonthValue(selectedValue);
        setDueDate(newDueDate);
    };

    const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const rawValue = e.target.value.replace(/[^0-9]/g, '');
        if (!rawValue) {
            setAmountDisplay('');
            return;
        }
        const numberValue = parseInt(rawValue, 10);
        setAmountDisplay(new Intl.NumberFormat('es-DO').format(numberValue));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!month || !amountDisplay || !dueDate) return;

        const amountCents = parseInt(amountDisplay.replace(/[^0-9]/g, ''), 10) * 100;
        const dueDateISO = dueDate.toISOString();

        try {
            await generateMutation.mutateAsync({
                month,
                amount: amountCents,
                dueDate: dueDateISO,
            });
            onClose();
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            {/* Override styles for close button hiding and animation */}
            <DialogContent className="w-full h-full sm:h-auto sm:max-w-[425px] flex flex-col justify-center sm:block bg-neutral-900 border-white/10 text-white p-6 sm:p-8 overflow-y-auto [&>button]:hidden sm:[&>button]:hidden duration-200 pt-12 sm:pt-8">

                {/* Custom Close Button - Top Right */}
                <div className="absolute right-6 top-6 sm:right-4 sm:top-4 z-50">
                    <DialogClose asChild>
                        <Button
                            type="button"
                            variant="ghost"
                            className="h-10 w-10 p-0 rounded-full bg-white/5 hover:bg-white/20 text-white border border-white/10 shadow-lg hover:rotate-90 transition-all duration-300"
                            onClick={onClose}
                        >
                            <X className="h-5 w-5" />
                            <span className="sr-only">Cerrar</span>
                        </Button>
                    </DialogClose>
                </div>

                <DialogHeader className="mb-8 sm:mb-4 text-center sm:text-left relative mt-10 sm:mt-0">
                    <DialogTitle className="font-sans text-3xl sm:text-2xl tracking-tight">Generar Cuotas</DialogTitle>
                    <DialogDescription className="text-neutral-400 text-sm sm:text-sm tracking-wide mt-2">
                        Esto creará una cuota para <strong className="text-white">todos</strong> los apartamentos registrados.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-8 sm:space-y-6 py-2 flex-1 sm:flex-none flex flex-col justify-center sm:block">
                    <div className="space-y-5">
                        <div className="space-y-2">
                            <Label htmlFor="amount" className="text-xs sm:text-[11px] uppercase font-bold tracking-widest text-neutral-500">Monto (RD$)</Label>
                            <Input
                                type="text"
                                id="amount"
                                value={amountDisplay}
                                onChange={handleAmountChange}
                                className="bg-white/5 border-white/10 text-white focus:border-white/20 font-sans text-xl sm:text-lg h-12 placeholder:text-neutral-600 rounded-lg"
                                placeholder="0"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="month" className="text-xs sm:text-[11px] uppercase font-bold tracking-widest text-neutral-500">Mes de Cobro</Label>
                            <div className="relative">
                                <select
                                    id="month"
                                    onChange={handleMonthChange}
                                    value={month}
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-lg py-3 px-4 text-white focus:outline-none focus:border-white/30 text-base sm:text-sm appearance-none cursor-pointer"
                                >
                                    <option value="" disabled className="bg-neutral-900 text-neutral-500">Seleccionar mes...</option>
                                    {Array.from({ length: 12 }).map((_, i) => {
                                        // Fixed list: Jan to Dec of Current Year
                                        const d = new Date(new Date().getFullYear(), i, 1);
                                        const value = format(d, 'yyyy-MM');
                                        const label = format(d, 'MMMM', { locale: es });
                                        // Capitalize
                                        const displayLabel = label.charAt(0).toUpperCase() + label.slice(1);

                                        return (
                                            <option key={value} value={value} className="bg-neutral-900 text-white">
                                                {displayLabel}
                                            </option>
                                        );
                                    })}
                                </select>
                                <div className="absolute right-4 top-3.5 pointer-events-none">
                                    <CalendarIcon className="h-4 w-4 text-white/50" />
                                </div>
                            </div>
                            <p className="text-[10px] sm:text-[11px] text-neutral-500 mt-1.5">
                                Seleccione el mes a facturar del año actual ({new Date().getFullYear()}).
                            </p>
                        </div>

                        <div className="space-y-2">
                            <Label className="text-xs sm:text-[11px] uppercase font-bold tracking-widest text-neutral-500">Vencimiento</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant={"outline"}
                                        className={cn(
                                            "w-full justify-between text-left font-normal bg-white/5 border-white/10 text-white hover:bg-white/10 hover:text-white h-12 px-4 text-base sm:text-sm rounded-lg transition-all",
                                            !dueDate && "text-neutral-500"
                                        )}
                                    >
                                        {dueDate ? format(dueDate, "PPP", { locale: es }) : <span>Seleccionar fecha</span>}
                                        <CalendarIcon className="mr-2 h-4 w-4 opacity-50" />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0 bg-neutral-950 border-white/10 text-white shadow-2xl" align="start">
                                    <Calendar
                                        mode="single"
                                        selected={dueDate}
                                        onSelect={(date) => date && setDueDate(date)}
                                        initialFocus
                                        locale={es}
                                    // className="bg-neutral-950 text-white p-4 border border-white/10 rounded-xl shadow-2xl"
                                    />
                                </PopoverContent>
                            </Popover>
                            <p className="text-[10px] sm:text-[11px] text-neutral-500 mt-1.5">Fecha límite de pago sin mora.</p>
                        </div>
                    </div>

                    {generateMutation.isError && (
                        <div className="p-4 sm:p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm flex items-center gap-2">
                            <AlertCircle className="h-5 w-5 sm:h-4 sm:w-4" />
                            <span>Error al generar cuotas. Intente nuevamente.</span>
                        </div>
                    )}

                    <DialogFooter className="pt-6 sm:pt-4 gap-3 flex-col sm:flex-row">
                        <Button variant="ghost" onClick={onClose} type="button" className="w-full sm:w-auto text-neutral-400 hover:text-white hover:bg-white/5 text-xs font-bold uppercase tracking-widest h-11 rounded-lg">
                            Cancelar
                        </Button>
                        <Button
                            onClick={handleSubmit}
                            disabled={generateMutation.isPending || !month || !dueDate}
                            className="w-full sm:w-auto bg-white text-black hover:bg-neutral-200 text-xs font-bold uppercase tracking-widest h-11 px-8 rounded-full shadow-lg shadow-white/5 transition-all"
                        >
                            {generateMutation.isPending && (
                                <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                            )}
                            Confirmar
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
