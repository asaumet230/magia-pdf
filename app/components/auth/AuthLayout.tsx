import { ReactNode } from 'react';

interface AuthLayoutProps {
    children: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
    return (
        <div className="min-h-screen bg-slate-100 text-slate-900 relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(59,130,246,0.16),transparent_32%),radial-gradient(circle_at_80%_0%,rgba(14,165,233,0.18),transparent_28%),radial-gradient(circle_at_50%_65%,rgba(59,130,246,0.14),transparent_30%)]" />
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] bg-[size:140px_140px]" />
            <div className="relative z-10 max-w-6xl mx-auto px-4 py-12 lg:py-20">
                <div className="grid items-stretch gap-10 lg:grid-cols-[1.05fr_0.95fr]">
                    <div className="hidden lg:flex flex-col justify-between rounded-3xl border border-slate-200 bg-white/90 p-10 shadow-[0_20px_100px_rgba(59,130,246,0.12)] backdrop-blur-xl">
                        <div className="flex items-center gap-3 text-sm uppercase tracking-[0.2em] text-slate-500">
                            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-white text-base font-semibold">M</span>
                            <span className="text-slate-700">Magia PDF</span>
                        </div>
                        <div className="space-y-6 mt-8">
                            <div className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-4 py-2 text-xs font-semibold text-sky-700 ring-1 ring-sky-200">
                                <span className="h-2 w-2 rounded-full bg-sky-500 animate-pulse" />
                                Catálogos claros, a pocos clicks
                            </div>
                            <h1 className="text-4xl font-semibold leading-tight text-slate-900">
                                Tu catálogo listo en minutos.
                            </h1>
                            <p className="text-slate-600 leading-relaxed">
                                Conecta tu tienda, scrapea Shopify o WooCommerce, guarda productos en PostgreSQL y exporta PDFs de catálogo en un flujo limpio y rápido.
                            </p>
                            <div className="grid grid-cols-3 gap-3 text-sm text-slate-600">
                                <div className="rounded-2xl border border-sky-300 bg-gradient-to-br from-sky-100 via-sky-50 to-white px-4 py-3 shadow-md shadow-sky-100/60">
                                    <p className="font-semibold text-slate-900">Scraping</p>
                                    <p className="text-slate-800">Shopify y WooCommerce</p>
                                </div>
                                <div className="rounded-2xl border border-indigo-300 bg-gradient-to-br from-indigo-100 via-indigo-50 to-white px-4 py-3 shadow-md shadow-indigo-100/60">
                                    <p className="font-semibold text-slate-900">Guardado</p>
                                    <p className="text-slate-800">Base de datos + historial en nube</p>
                                </div>
                                <div className="rounded-2xl border border-emerald-300 bg-gradient-to-br from-emerald-100 via-emerald-50 to-white px-4 py-3 shadow-md shadow-emerald-100/60">
                                    <p className="font-semibold text-slate-900">Catálogos</p>
                                    <p className="text-slate-800">PDF listos para compartir</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 pt-3 text-xs text-slate-600">
                                <span className="inline-flex items-center gap-2 rounded-full bg-slate-900 text-white px-3 py-1">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                    Protegido
                                </span>
                                <span className="text-slate-700">Powered by Magia PDF</span>
                            </div>
                        </div>
                    </div>

                    <div className="w-full">
                        <div className="bg-white shadow-[0_20px_80px_rgba(59,130,246,0.08)] border border-slate-200 rounded-3xl p-6 sm:p-8">
                            {children}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
