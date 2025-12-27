'use client';

import { useState } from 'react';
import { X, Save, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { CustomAttributeMapping } from '@/lib/parsers/interfaces/IFileParser';

interface AdvancedAttributeEditorProps {
  attributes: CustomAttributeMapping[];
  onSave: (attributes: CustomAttributeMapping[]) => void;
  onClose: () => void;
}

export function AdvancedAttributeEditor({
  attributes,
  onSave,
  onClose,
}: AdvancedAttributeEditorProps) {
  const [localAttributes, setLocalAttributes] = useState<CustomAttributeMapping[]>(attributes);

  const handleToggle = (index: number) => {
    const updated = [...localAttributes];
    updated[index] = { ...updated[index], enabled: !updated[index].enabled };
    setLocalAttributes(updated);
  };

  const handleDisplayNameChange = (index: number, value: string) => {
    const updated = [...localAttributes];
    updated[index] = { ...updated[index], displayName: value };
    setLocalAttributes(updated);
  };

  const handleUnitChange = (index: number, value: string) => {
    const updated = [...localAttributes];
    updated[index] = { ...updated[index], unit: value || undefined };
    setLocalAttributes(updated);
  };

  const handleTypeChange = (index: number, value: 'text' | 'number' | 'boolean' | 'date') => {
    const updated = [...localAttributes];
    updated[index] = { ...updated[index], type: value };
    setLocalAttributes(updated);
  };

  const handleRemove = (index: number) => {
    const updated = localAttributes.filter((_, i) => i !== index);
    setLocalAttributes(updated);
  };

  const handleSave = () => {
    onSave(localAttributes);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <div>
            <h3 className="text-xl font-semibold text-slate-900">Editor Avanzado de Atributos</h3>
            <p className="text-sm text-slate-600 mt-1">
              Personaliza cada atributo individualmente
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-4">
            {localAttributes.map((attr, index) => (
              <div
                key={index}
                className={cn(
                  'border rounded-xl p-4 transition-all',
                  attr.enabled
                    ? 'bg-white border-purple-200'
                    : 'bg-slate-50 border-slate-200 opacity-60'
                )}
              >
                <div className="flex items-start gap-4">
                  {/* Checkbox */}
                  <input
                    type="checkbox"
                    checked={attr.enabled}
                    onChange={() => handleToggle(index)}
                    className="mt-1 w-5 h-5 text-purple-600 border-slate-300 rounded focus:ring-purple-500"
                  />

                  {/* Content */}
                  <div className="flex-1 space-y-4">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {attr.displayName}
                        </p>
                        <p className="text-xs text-slate-500">
                          Columna: <span className="font-mono">{attr.columnName}</span>
                        </p>
                      </div>
                      <button
                        onClick={() => handleRemove(index)}
                        className="p-2 hover:bg-red-100 rounded-lg transition-colors group"
                        title="Eliminar atributo"
                      >
                        <Trash2 className="w-4 h-4 text-slate-400 group-hover:text-red-600" />
                      </button>
                    </div>

                    {/* Inputs (solo visibles si está habilitado) */}
                    {attr.enabled && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Display Name */}
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-2">
                            Nombre para mostrar
                          </label>
                          <input
                            type="text"
                            value={attr.displayName}
                            onChange={(e) => handleDisplayNameChange(index, e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                            placeholder="Ej: Peso"
                          />
                        </div>

                        {/* Type */}
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-2">
                            Tipo de dato
                          </label>
                          <select
                            value={attr.type || 'text'}
                            onChange={(e) =>
                              handleTypeChange(
                                index,
                                e.target.value as 'text' | 'number' | 'boolean' | 'date'
                              )
                            }
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                          >
                            <option value="text">Texto</option>
                            <option value="number">Número</option>
                            <option value="boolean">Sí/No</option>
                            <option value="date">Fecha</option>
                          </select>
                        </div>

                        {/* Unit */}
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-2">
                            Unidad (opcional)
                          </label>
                          <input
                            type="text"
                            value={attr.unit || ''}
                            onChange={(e) => handleUnitChange(index, e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                            placeholder="Ej: kg, cm, L, V"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {localAttributes.length === 0 && (
              <div className="text-center py-12">
                <p className="text-slate-500">No hay atributos personalizados</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-slate-200 bg-slate-50">
          <p className="text-sm text-slate-600">
            {localAttributes.filter(a => a.enabled).length} de {localAttributes.length} atributos habilitados
          </p>
          <div className="flex gap-3">
            <Button onClick={onClose} variant="outline">
              Cancelar
            </Button>
            <Button onClick={handleSave} className="flex items-center gap-2">
              <Save className="w-4 h-4" />
              Guardar cambios
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
