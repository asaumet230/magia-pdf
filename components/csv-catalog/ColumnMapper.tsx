'use client';

import { useState } from 'react';
import { CheckCircle, AlertCircle, Settings2, Sparkles, ChevronDown, ChevronUp, Edit3, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ColumnMapping, CustomAttributeMapping } from '@/lib/parsers/interfaces/IFileParser';
import { AdvancedAttributeEditor } from './AdvancedAttributeEditor';

interface ColumnMapperProps {
  detectedMapping: ColumnMapping;
  rawHeaders: string[];
  previewData?: any[]; // Primeros productos para vista previa
  onConfirm: (mapping: ColumnMapping) => void;
  onCancel: () => void;
  className?: string;
}

export function ColumnMapper({
  detectedMapping,
  rawHeaders,
  previewData = [],
  onConfirm,
  onCancel,
  className,
}: ColumnMapperProps) {
  const [mapping, setMapping] = useState<ColumnMapping>(detectedMapping);
  const [includeAllAttributes, setIncludeAllAttributes] = useState(true);
  const [showAttributesList, setShowAttributesList] = useState(false);
  const [showAdvancedEditor, setShowAdvancedEditor] = useState(false);

  const requiredFields = ['sku', 'name', 'price'];
  const optionalFields = ['description', 'category', 'stock', 'imageUrl'];

  const isValid = requiredFields.every((field) => mapping[field as keyof ColumnMapping]);

  const handleSelectChange = (field: string, value: string) => {
    setMapping({ ...mapping, [field]: value });
  };

  const handleIncludeAllToggle = () => {
    setIncludeAllAttributes(!includeAllAttributes);

    // Si activa "incluir todo", habilitar todos los atributos
    if (!includeAllAttributes && mapping.customAttributes) {
      const updated = mapping.customAttributes.map(attr => ({ ...attr, enabled: true }));
      setMapping({ ...mapping, customAttributes: updated });
    }
  };

  const handleAttributeToggle = (index: number) => {
    if (!mapping.customAttributes) return;

    const updated = [...mapping.customAttributes];
    updated[index] = { ...updated[index], enabled: !updated[index].enabled };
    setMapping({ ...mapping, customAttributes: updated });

    // Si desmarca alguno, desactivar "incluir todo"
    if (updated[index].enabled === false) {
      setIncludeAllAttributes(false);
    }
  };

  const handleAdvancedEditorSave = (updatedAttributes: CustomAttributeMapping[]) => {
    setMapping({ ...mapping, customAttributes: updatedAttributes });
    setShowAdvancedEditor(false);
  };

  const enabledAttributesCount = mapping.customAttributes?.filter(attr => attr.enabled).length || 0;
  const totalAttributesCount = mapping.customAttributes?.length || 0;

  // Obtener primer producto para vista previa
  const previewProduct = previewData[0] || {};

  // Campos estándar detectados (para mostrar en preview)
  const standardFieldsDetected = [
    mapping.description && 'Descripción',
    mapping.category && 'Categoría',
    mapping.stock && 'Stock',
    mapping.imageUrl && 'Imagen URL'
  ].filter(Boolean);

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 rounded-lg bg-sky-100 flex items-center justify-center">
          <Settings2 className="w-5 h-5 text-sky-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Configuración del Catálogo</h3>
          <p className="text-sm text-slate-600">Confirma los campos principales detectados</p>
        </div>
      </div>

      {/* Campos Principales */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="bg-slate-50 px-4 py-3 border-b border-slate-200">
          <h4 className="text-sm font-semibold text-slate-700 uppercase">Campos Principales</h4>
        </div>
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
                      value={(mapping[field as keyof ColumnMapping] as string) || ''}
                      onChange={(e) => handleSelectChange(field, e.target.value)}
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
                    <span className="text-sm font-medium text-slate-700 capitalize">
                      {field === 'imageUrl' ? 'Imagen URL' : field}
                    </span>
                    <span className="text-xs text-slate-500 ml-1">(opcional)</span>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={(mapping[field as keyof ColumnMapping] as string) || ''}
                      onChange={(e) => handleSelectChange(field, e.target.value)}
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

      {/* Atributos Adicionales - NUEVO DISEÑO HÍBRIDO */}
      {totalAttributesCount > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h4 className="text-lg font-semibold text-slate-900">Atributos Adicionales</h4>
              <p className="text-sm text-slate-600">
                Se detectaron {totalAttributesCount} columnas adicionales
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
            {/* Checkbox principal */}
            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={includeAllAttributes}
                onChange={handleIncludeAllToggle}
                className="mt-1 w-5 h-5 text-purple-600 border-slate-300 rounded focus:ring-purple-500"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-slate-900 group-hover:text-purple-700 transition-colors">
                    Incluir todas automáticamente
                  </span>
                  <span className="px-2 py-0.5 text-xs font-medium bg-purple-100 text-purple-700 rounded-full">
                    Recomendado
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Todas las columnas adicionales se importarán como atributos del producto
                </p>
              </div>
            </label>

            {/* Collapsible: Ver atributos detectados */}
            <div className="border-t border-slate-200 pt-3">
              <button
                onClick={() => setShowAttributesList(!showAttributesList)}
                className="flex items-center justify-between w-full text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors"
              >
                <span>
                  {showAttributesList ? 'Ocultar' : 'Ver'} atributos detectados ({enabledAttributesCount}/{totalAttributesCount} habilitados)
                </span>
                {showAttributesList ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>

              {showAttributesList && (
                <div className="mt-3 space-y-2 max-h-64 overflow-y-auto">
                  {mapping.customAttributes?.map((attr, index) => (
                    <label
                      key={index}
                      className={cn(
                        'flex items-center gap-2 p-2 rounded-lg border transition-all cursor-pointer',
                        attr.enabled
                          ? 'bg-purple-50 border-purple-200 hover:bg-purple-100'
                          : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={attr.enabled}
                        onChange={() => handleAttributeToggle(index)}
                        className="w-4 h-4 text-purple-600 border-slate-300 rounded focus:ring-purple-500"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-slate-900 truncate">
                            {attr.displayName}
                          </span>
                          {attr.unit && (
                            <span className="text-xs text-slate-500">({attr.unit})</span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500">
                          Columna: <span className="font-mono">{attr.columnName}</span>
                          {attr.type && ` • Tipo: ${attr.type}`}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              )}

              {/* Botón para editor avanzado */}
              <div className="mt-3 pt-3 border-t border-slate-200">
                <button
                  onClick={() => setShowAdvancedEditor(true)}
                  className="flex items-center gap-2 text-sm text-purple-600 hover:text-purple-700 font-medium transition-colors"
                >
                  <Edit3 className="w-4 h-4" />
                  Editar atributos individualmente
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Vista Previa */}
      {previewData.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
              <Eye className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h4 className="text-lg font-semibold text-slate-900">Vista Previa</h4>
              <p className="text-sm text-slate-600">Así se verá tu producto</p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 rounded-xl p-5">
            <div className="bg-white rounded-lg p-4 shadow-sm">
              {/* Producto preview */}
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-slate-500 font-medium uppercase">SKU</p>
                  <p className="text-sm font-mono text-slate-700">
                    {previewProduct.sku || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-lg font-semibold text-slate-900">
                    {previewProduct.name || 'Nombre del producto'}
                  </p>
                  <p className="text-2xl font-bold text-emerald-600">
                    ${previewProduct.price || '0.00'}
                  </p>
                </div>

                {/* Campos opcionales */}
                {(previewProduct.description || previewProduct.category || previewProduct.stock) && (
                  <div className="pt-3 border-t border-slate-200 space-y-2">
                    {previewProduct.description && (
                      <div>
                        <p className="text-xs text-slate-500 font-medium">Descripción</p>
                        <p className="text-sm text-slate-700 line-clamp-2">
                          {previewProduct.description}
                        </p>
                      </div>
                    )}
                    {previewProduct.category && (
                      <div>
                        <p className="text-xs text-slate-500 font-medium">Categoría</p>
                        <span className="inline-block px-2 py-1 text-xs bg-sky-100 text-sky-700 rounded-md">
                          {previewProduct.category}
                        </span>
                      </div>
                    )}
                    {previewProduct.stock && (
                      <div>
                        <p className="text-xs text-slate-500 font-medium">Stock</p>
                        <p className="text-sm text-slate-700">
                          {previewProduct.stock} unidades
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Atributos personalizados */}
                {previewProduct.attributes && previewProduct.attributes.length > 0 && (
                  <div className="pt-3 border-t border-slate-200">
                    <p className="text-xs text-slate-500 font-medium uppercase mb-2">
                      Atributos
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {previewProduct.attributes
                        .slice(0, 6)
                        .map((attr: any, index: number) => {
                          if (!attr || !attr.options || !attr.options[0]) return null;

                          return (
                            <div key={index} className="text-sm">
                              <span className="text-slate-600">• {attr.name}:</span>{' '}
                              <span className="text-slate-900 font-medium">{attr.options[0]}</span>
                            </div>
                          );
                        })}
                    </div>
                    {previewProduct.attributes.length > 6 && (
                      <p className="text-xs text-slate-500 mt-2">
                        (+{previewProduct.attributes.length - 6} atributos más)
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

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
          {isValid ? 'Continuar →' : 'Complete campos obligatorios'}
        </Button>
      </div>

      {/* Modal Editor Avanzado */}
      {showAdvancedEditor && mapping.customAttributes && (
        <AdvancedAttributeEditor
          attributes={mapping.customAttributes}
          onSave={handleAdvancedEditorSave}
          onClose={() => setShowAdvancedEditor(false)}
        />
      )}
    </div>
  );
}
