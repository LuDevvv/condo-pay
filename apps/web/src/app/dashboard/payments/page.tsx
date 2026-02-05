export default function PaymentsPage() {
    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Pagos</h1>
                    <p className="text-slate-500 text-sm">Registro de pagos recibidos y comprobantes</p>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center text-slate-500">
                <p>Tabla de pagos en construcción...</p>
            </div>
        </div>
    );
}
