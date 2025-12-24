'use client';

import { useCallback, useState } from 'react';
import { FileSpreadsheet, Upload, AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { CSVFileValidator } from '@/lib/validators/csv-file-validator';

interface FileDropzoneProps {
  onFileSelected: (file: File) => void;
  disabled?: boolean;
  className?: string;
}

export function FileDropzone({
  onFileSelected,
  disabled = false,
  className,
}: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFile = (file: File) => {
    // Validar archivo
    const validation = CSVFileValidator.validate(file);
    if (!validation.isValid) {
      setError(validation.errors[0]);
      setSelectedFile(null);
      return;
    }

    setError(null);
    setSelectedFile(file);
    onFileSelected(file);
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      if (disabled) return;

      const file = e.dataTransfer.files[0];
      if (!file) return;

      handleFile(file);
    },
    [disabled, onFileSelected]
  );

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
          <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-900">Archivo de productos</h3>
          <p className="text-sm text-slate-600">
            Carga tu Excel o CSV con los datos
          </p>
        </div>
      </div>

      {/* Dropzone */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        className={cn(
          'relative rounded-2xl border-2 border-dashed transition-all duration-300',
          'hover:border-emerald-400 hover:bg-emerald-50/50 cursor-pointer group',
          isDragging && 'border-emerald-500 bg-emerald-50 scale-[1.02]',
          disabled && 'opacity-50 cursor-not-allowed',
          error && 'border-red-300 bg-red-50/50',
          !error && !selectedFile && 'border-slate-300',
          selectedFile && 'border-emerald-400 bg-emerald-50/30'
        )}
      >
        <input
          type="file"
          accept=".csv,.xlsx,.xls"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
          disabled={disabled}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          id="file-upload"
        />

        <label htmlFor="file-upload" className="flex flex-col items-center justify-center py-12 px-6 cursor-pointer">
          <div
            className={cn(
              'w-16 h-16 rounded-full mb-4 flex items-center justify-center transition-all',
              'group-hover:scale-110',
              isDragging ? 'bg-emerald-500' : 'bg-slate-100',
              selectedFile && 'bg-emerald-500'
            )}
          >
            {selectedFile ? (
              <CheckCircle2 className="w-8 h-8 text-white" />
            ) : (
              <Upload className={cn('w-8 h-8', isDragging ? 'text-white' : 'text-slate-600')} />
            )}
          </div>

          {selectedFile ? (
            <div className="text-center">
              <p className="text-lg font-semibold text-emerald-700 mb-1">{selectedFile.name}</p>
              <p className="text-sm text-slate-600">{(selectedFile.size / 1024).toFixed(1)} KB</p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="mt-2"
                onClick={(e) => {
                  e.preventDefault();
                  setSelectedFile(null);
                  setError(null);
                }}
              >
                Cambiar archivo
              </Button>
            </div>
          ) : (
            <div className="text-center">
              <p className="text-lg font-semibold text-slate-900 mb-1">
                {isDragging ? '¡Suelta el archivo aquí!' : 'Arrastra tu archivo aquí'}
              </p>
              <p className="text-sm text-slate-600 mb-3">o haz clic para seleccionar</p>
              <p className="text-xs text-slate-500">
                Formatos: .csv, .xlsx, .xls • Máx. {CSVFileValidator.getMaxSizeMB()}MB
              </p>
            </div>
          )}
        </label>
      </div>

      {/* Error state */}
      {error && (
        <div className="flex items-start gap-2 p-4 bg-red-50 border border-red-200 rounded-xl">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}
    </div>
  );
}
