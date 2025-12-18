'use client';

import { Rocket } from 'lucide-react';

interface HeroSectionProps {
  isFirstVisit: boolean;
}

export function HeroSection({ isFirstVisit }: HeroSectionProps) {
  if (!isFirstVisit) return null;

  return (
    <div className="bg-linear-to-br from-sky-500 via-blue-600 to-indigo-600 rounded-3xl p-8 md:p-12 text-white mb-8 shadow-xl">
      <div className="max-w-3xl">
        <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 mb-4">
          <Rocket size={16} />
          <span className="text-sm font-semibold">Bienvenido a Magia PDF</span>
        </div>
        <h2 className="text-3xl md:text-4xl font-bold mb-4">
          Genera catálogos profesionales sin esfuerzo
        </h2>
        <p className="text-lg text-sky-50 mb-6">
          Conecta tu tienda Shopify o WooCommerce, o sube tus archivos CSV.
          Nosotros nos encargamos del resto.
        </p>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              ✓
            </div>
            <span>Sin código</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              ✓
            </div>
            <span>Setup en minutos</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              ✓
            </div>
            <span>PDFs profesionales</span>
          </div>
        </div>
      </div>
    </div>
  );
}
