'use client';

import { useState } from 'react';
import { CheckCircle, AlertCircle, Settings2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ColumnMapping } from '@/lib/parsers/interfaces/IFileParser';

interface ColumnMapperProps {
  detectedMapping: ColumnMapping;
  rawHeaders: string[];
  onConfirm: (mapping: ColumnMapping) => void;
  onCancel: () => void;
  className?: string;
}

export function ColumnMapper({
  detectedMapping,
  rawHeaders,
  onConfirm,
  onCancel,
  className,
}: ColumnMapperProps) {
  const [mapping, setMapping] = useState<ColumnMapping>(detectedMapping);

  const requiredFields = ['sku', 'name', 'price'];
  const optionalFields = ['description', 'category'];

  const isValid = requiredFields.every((field) => mapping[field as keyof ColumnMapping]);

  const handleSelectChange = (field: keyof ColumnMapping, value: string) => {
    setMapping({ ...mapping, [field]: value });
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 rounded-lg bg-sky-100 flex items-center justify-center">
          <Settings2 className="w-5 h-5 text-sky-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Mapeo de columnas</h3>
          <p className="text-sm text-slate-600">Confirma o ajusta las columnas detectadas</p>
        </div>
      </div>

      {/* Mapping Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase">
                  Campo
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase">
                  Columna en Excel
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-700 uppercase">
                  Estado
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {/* Required Fields */}
              {requiredFields.map((field) => (
                <tr key={field} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-slate-900 capitalize">{field}</span>
                      <span className="text-xs text-red-600">*</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={mapping[field as keyof ColumnMapping] || ''}
                      onChange={(e) => handleSelectChange(field as keyof ColumnMapping, e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                    >
                      <option value="">-- Seleccionar --</option>
                      {rawHeaders.map((header) => (
                        <option key={header} value={header}>
                          {header}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {mapping[field as keyof ColumnMapping] ? (
                      <CheckCircle className="w-5 h-5 text-emerald-600 inline-block" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-red-600 inline-block" />
                    )}
                  </td>
                </tr>
              ))}

              {/* Optional Fields */}
              {optionalFields.map((field) => (
                <tr key={field} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <span className="text-sm font-medium text-slate-700 capitalize">{field}</span>
                    <span className="text-xs text-slate-500 ml-1">(opcional)</span>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={mapping[field as keyof ColumnMapping] || ''}
                      onChange={(e) => handleSelectChange(field as keyof ColumnMapping, e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                    >
                      <option value="">-- No mapear --</option>
                      {rawHeaders.map((header) => (
                        <option key={header} value={header}>
                          {header}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {mapping[field as keyof ColumnMapping] ? (
                      <CheckCircle className="w-5 h-5 text-emerald-600 inline-block" />
                    ) : (
                      <span className="text-xs text-slate-400">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Info */}
      <div className="flex items-start gap-2 p-4 bg-sky-50 border border-sky-200 rounded-xl">
        <AlertCircle className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
        <div className="text-sm text-sky-700">
          <p className="font-medium mb-1">Campos obligatorios</p>
          <p>Los campos marcados con * son obligatorios para crear el catálogo</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <Button onClick={onCancel} variant="outline" className="flex-1">
          Cancelar
        </Button>
        <Button onClick={() => onConfirm(mapping)} disabled={!isValid} className="flex-1">
          {isValid ? 'Confirmar mapeo' : 'Complete campos obligatorios'}
        </Button>
      </div>
    </div>
  );
}
