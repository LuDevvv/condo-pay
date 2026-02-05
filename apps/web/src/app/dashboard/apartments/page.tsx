'use client';

import { useApartments } from '@/hooks/useApartments';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Building, User, Mail, PlusCircle, AlertCircle, Loader2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';

export default function ApartmentsPage() {
    // Hooks
    const { data: apartments, isLoading, isError } = useApartments();

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <Skeleton className="h-8 w-48 bg-white/5" />
                    <Skeleton className="h-10 w-32 bg-white/5" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Array.from({ length: 9 }).map((_, i) => (
                        <Skeleton key={i} className="h-40 w-full rounded-xl bg-white/5" />
                    ))}
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex h-[50vh] flex-col items-center justify-center space-y-4 text-center">
                <div className="rounded-full bg-rose-500/10 p-4">
                    <AlertCircle className="h-8 w-8 text-rose-500" />
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-white">Error al cargar apartamentos</h3>
                    <p className="text-neutral-400 max-w-sm mx-auto mt-1">
                        No se pudieron obtener los datos. Por favor verifique su conexión o intente más tarde.
                    </p>
                </div>
                <Button onClick={() => window.location.reload()} variant="outline" className="border-white/10 text-white hover:bg-white/5">
                    Reintentar
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Apartamentos</h1>
                    <p className="text-neutral-400 mt-1">Gestión de unidades y residentes</p>
                </div>
                <Button className="bg-white text-black hover:bg-neutral-200 rounded-full font-medium sm:w-auto w-full">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Nuevo Apartamento
                </Button>
            </div>

            {(!apartments || apartments.length === 0) ? (
                <div className="flex flex-col items-center justify-center min-h-[400px] border border-dashed border-white/10 rounded-2xl bg-white/[0.02]">
                    <div className="p-4 rounded-full bg-white/5 mb-4">
                        <Building className="h-8 w-8 text-neutral-400" />
                    </div>
                    <p className="text-white font-medium mb-1">No hay apartamentos registrados</p>
                    <p className="text-neutral-500 text-sm">Comience registrando la primera unidad del condominio.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {apartments.map((apt: any) => (
                        <Card key={apt.id} className="bg-neutral-900 border-white/10 hover:border-white/20 transition-all duration-300 group">
                            <CardHeader className="pb-3">
                                <CardTitle className="flex items-center justify-between text-white text-lg">
                                    <span className="font-mono tracking-wider">{apt.block ? `${apt.block}-` : ''}{apt.number}</span>
                                    <div className="h-8 w-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
                                        <Building className="h-4 w-4 text-white/50 group-hover:text-white transition-colors" />
                                    </div>
                                </CardTitle>
                                <CardDescription className="text-neutral-500 text-xs uppercase tracking-widest font-bold">
                                    Unidad
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex items-center text-sm text-neutral-300">
                                    <User className="mr-3 h-4 w-4 text-neutral-500" />
                                    <span className="truncate">{apt.residentName || 'Sin residente'}</span>
                                </div>
                                <div className="flex items-center text-sm text-neutral-300">
                                    <Mail className="mr-3 h-4 w-4 text-neutral-500" />
                                    <span className="truncate text-xs opacity-70">{apt.residentEmail || '-'}</span>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
