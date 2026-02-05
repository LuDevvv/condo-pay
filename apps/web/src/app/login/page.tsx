'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Eye, EyeOff, ArrowRight, Check } from 'lucide-react';

export default function LoginPage() {
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Credenciales inválidas');
            }

            if (typeof window !== 'undefined') {
                localStorage.setItem('admin_token', password);
                if (email) localStorage.setItem('rememberED_email', email);
            }

            router.refresh();
            router.push('/dashboard');
        } catch (err: any) {
            setError(err.message);
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex w-full font-sans bg-black">

            {/* Left Side - Image & Branding */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-neutral-900 flex-col justify-between p-16 text-white overflow-hidden">
                {/* Background Image with Overlay */}
                <div className="absolute inset-0 z-0">
                    <img
                        src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070&auto=format&fit=crop"
                        alt="Architecture"
                        className="w-full h-full object-cover opacity-40 grayscale"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/90" />
                </div>

                {/* Header Logo */}
                <div className="relative z-10 flex items-center gap-4">
                    {/* Custom SVG Logo */}
                    <div className="w-10 h-10 border border-white/20 flex items-center justify-center rounded-full backdrop-blur-sm bg-white/5">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M2 17L12 22L22 17" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M2 12L12 17L22 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </div>
                    <span className="text-lg font-medium tracking-[0.2em] uppercase opacity-90">Condopay</span>
                </div>

                {/* Hero Text */}
                <div className="relative z-10 max-w-xl mb-12">
                    <h1 className="text-5xl md:text-6xl font-sans leading-tight mb-8">
                        <span className="italic block mb-2 opacity-80">Redefiniendo</span>
                        la gestión residencial.
                    </h1>
                    <p className="text-lg text-white/60 font-light leading-relaxed max-w-md border-l border-white/20 pl-6">
                        Una plataforma diseñada para comunidades que valoran la transparencia, la seguridad y la excelencia operativa.
                    </p>
                </div>

                {/* Footer */}
                <div className="relative z-10 flex justify-between items-end w-full">
                    <div className="text-[10px] text-white/40 tracking-[0.2em] uppercase font-semibold">
                        © 2026 Condopay
                    </div>
                    {/* Pagination dots removed as requested */}
                </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center bg-neutral-950 p-8 lg:p-24 relative">
                {/* Decorative grid */}
                <div className="absolute inset-0 opacity-[0.03]"
                    style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}>
                </div>

                <div className="w-full max-w-md relative z-10">
                    <div className="mb-12">
                        <h2 className="text-4xl text-white mb-3 font-sans">Bienvenido</h2>
                        <p className="text-neutral-400 text-sm tracking-wide">Ingrese sus credenciales para acceder al sistema.</p>
                    </div>

                    <form onSubmit={handleLogin}>
                        {/* Email */}
                        <div className="mb-8 group">
                            <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest mb-3 ml-1 group-focus-within:text-white transition-colors">
                                Correo Electrónico
                            </label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="ej. usuario@condopay.com"
                                className="w-full py-4 bg-transparent border-b border-white/20 text-white placeholder:text-neutral-700 focus:outline-none focus:border-white transition-all text-lg font-light"
                            />
                        </div>

                        {/* Password */}
                        <div className="mb-8 relative group">
                            <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest mb-3 ml-1 group-focus-within:text-white transition-colors">
                                Contraseña
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full py-4 bg-transparent border-b border-white/20 text-white placeholder:text-neutral-700 focus:outline-none focus:border-white transition-all text-lg font-light pr-10"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-0 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white transition-colors p-2"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        {/* Remember me & Forgot Password */}
                        <div className="flex items-center justify-between mb-12">
                            <label className="flex items-center gap-3 cursor-pointer group">
                                <div className="relative flex items-center">
                                    <input
                                        type="checkbox"
                                        id="remember"
                                        className="peer appearance-none w-5 h-5 border border-white/20 rounded bg-transparent checked:bg-white checked:border-white transition-all cursor-pointer"
                                    />
                                    <Check className="w-3 h-3 text-black absolute left-1 top-1 opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none" />
                                </div>
                                <span className="text-xs text-neutral-400 group-hover:text-white uppercase tracking-wider transition-colors select-none">
                                    Recuérdame
                                </span>
                            </label>
                            {/* Forgot password removed as requested */}
                        </div>

                        {error && (
                            <div className="mb-6 p-4 bg-red-900/20 border border-red-900/50 text-red-200 text-sm rounded">
                                {error}
                            </div>
                        )}

                        {/* Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-white text-black font-bold py-5 text-xs uppercase tracking-[0.25em] hover:bg-neutral-200 transition-all flex items-center justify-center gap-3 group"
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                                <>
                                    <span>Iniciar Sesión</span>
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
