'use client';

import { useState } from 'react';
import { CheckCircle, AlertCircle, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { MatchingReport } from '@/lib/matchers/interfaces/ISKUMatcher';

interface ValidationReportProps {
  matchingReport: MatchingReport;
  onContinue: () => void;
  onCancel: () => void;
  className?: string;
}

export function ValidationReport({
  matchingReport,
  onContinue,
  onCancel,
  className,
}: ValidationReportProps) {
  const [showUnmatched, setShowUnmatched] = useState(false);
  const [showOrphanImages, setShowOrphanImages] = useState(false);

  const hasIssues =
    matchingReport.unmatchedProducts.length > 0 || matchingReport.unmatchedImages.length > 0;

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="text-center">
        <h3 className="text-2xl font-bold text-slate-900 mb-2">Reporte de Validación</h3>
        <p className="text-slate-600">Revisa el resultado del matching antes de continuar</p>
      </div>

      {/* Success Rate Card */}
      <div
        className={cn(
          'p-6 rounded-2xl border-2',
          matchingReport.successRate >= 90
            ? 'bg-emerald-50 border-emerald-200'
            : matchingReport.successRate >= 70
              ? 'bg-amber-50 border-amber-200'
              : 'bg-red-50 border-red-200'
        )}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            {matchingReport.successRate >= 90 ? (
              <CheckCircle className="w-8 h-8 text-emerald-600" />
            ) : matchingReport.successRate >= 70 ? (
              <AlertTriangle className="w-8 h-8 text-amber-600" />
            ) : (
              <AlertCircle className="w-8 h-8 text-red-600" />
            )}
            <div>
              <h4 className="text-lg font-semibold text-slate-900">
                {matchingReport.successRate.toFixed(1)}% de productos con imagen
              </h4>
              <p className="text-sm text-slate-600">
                {matchingReport.matched.length} de {matchingReport.totalProducts} productos
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-slate-900">
              {matchingReport.matched.length}/{matchingReport.totalProducts}
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-white rounded-full h-3 overflow-hidden">
          <div
            className={cn(
              'h-full transition-all duration-500',
              matchingReport.successRate >= 90
                ? 'bg-emerald-500'
                : matchingReport.successRate >= 70
                  ? 'bg-amber-500'
                  : 'bg-red-500'
            )}
            style={{ width: `${matchingReport.successRate}%` }}
          />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-white border border-slate-200 rounded-xl">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-5 h-5 text-emerald-600" />
            <span className="text-sm font-medium text-slate-700">Con imagen</span>
          </div>
          <p className="text-2xl font-bold text-slate-900">{matchingReport.matched.length}</p>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-xl">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="w-5 h-5 text-amber-600" />
            <span className="text-sm font-medium text-slate-700">Sin imagen</span>
          </div>
          <p className="text-2xl font-bold text-slate-900">
            {matchingReport.unmatchedProducts.length}
          </p>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-xl">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-5 h-5 text-slate-600" />
            <span className="text-sm font-medium text-slate-700">Imágenes sin producto</span>
          </div>
          <p className="text-2xl font-bold text-slate-900">{matchingReport.unmatchedImages.length}</p>
        </div>
      </div>

      {/* Warnings */}
      {hasIssues && (
        <div className="space-y-3">
          {/* Unmatched Products */}
          {matchingReport.unmatchedProducts.length > 0 && (
            <div className="border border-amber-200 rounded-xl overflow-hidden">
              <button
                onClick={() => setShowUnmatched(!showUnmatched)}
                className="w-full p-4 bg-amber-50 hover:bg-amber-100 transition-colors flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-600" />
                  <span className="font-medium text-amber-900">
                    {matchingReport.unmatchedProducts.length} productos sin imagen
                  </span>
                </div>
                {showUnmatched ? (
                  <ChevronUp className="w-5 h-5 text-amber-600" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-amber-600" />
                )}
              </button>
              {showUnmatched && (
                <div className="p-4 bg-white max-h-48 overflow-y-auto">
                  <ul className="space-y-1">
                    {matchingReport.unmatchedProducts.slice(0, 20).map((sku, index) => (
                      <li key={index} className="text-sm text-slate-700">
                        • {sku}
                      </li>
                    ))}
                    {matchingReport.unmatchedProducts.length > 20 && (
                      <li className="text-sm text-slate-500 italic">
                        ... y {matchingReport.unmatchedProducts.length - 20} más
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Orphan Images */}
          {matchingReport.unmatchedImages.length > 0 && (
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <button
                onClick={() => setShowOrphanImages(!showOrphanImages)}
                className="w-full p-4 bg-slate-50 hover:bg-slate-100 transition-colors flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-slate-600" />
                  <span className="font-medium text-slate-900">
                    {matchingReport.unmatchedImages.length} imágenes sin producto asociado
                  </span>
                </div>
                {showOrphanImages ? (
                  <ChevronUp className="w-5 h-5 text-slate-600" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-slate-600" />
                )}
              </button>
              {showOrphanImages && (
                <div className="p-4 bg-white max-h-48 overflow-y-auto">
                  <ul className="space-y-1">
                    {matchingReport.unmatchedImages.slice(0, 20).map((filename, index) => (
                      <li key={index} className="text-sm text-slate-700">
                        • {filename}
                      </li>
                    ))}
                    {matchingReport.unmatchedImages.length > 20 && (
                      <li className="text-sm text-slate-500 italic">
                        ... y {matchingReport.unmatchedImages.length - 20} más
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Info */}
      <div className="flex items-start gap-2 p-4 bg-sky-50 border border-sky-200 rounded-xl">
        <AlertCircle className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
        <div className="text-sm text-sky-700">
          <p className="font-medium mb-1">¿Continuar de todas formas?</p>
          <p>
            Los productos sin imagen aparecerán en el catálogo con un placeholder. Puedes agregar las
            imágenes faltantes más tarde.
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <Button onClick={onCancel} variant="outline" className="flex-1">
          Cancelar
        </Button>
        <Button onClick={onContinue} className="flex-1">
          Sí, crear catálogo
        </Button>
      </div>
    </div>
  );
}
