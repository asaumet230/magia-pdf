'use client';

import { useCallback, useState } from 'react';
import { Images, Upload, X, AlertCircle, CheckCircle2 } from 'lucide-react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ImageValidator } from '@/lib/validators/image-validator';
import { SKUNormalizer } from '@/lib/matchers/SKUNormalizer';

export interface ImageFile {
  file: File;
  preview: string;
  sku: string;
}

interface ImageDropzoneProps {
  onImagesSelected: (images: ImageFile[]) => void;
  disabled?: boolean;
  className?: string;
}

export function ImageDropzone({
  onImagesSelected,
  disabled = false,
  className,
}: ImageDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [images, setImages] = useState<ImageFile[]>([]);
  const [error, setError] = useState<string | null>(null);

  const processFiles = async (files: FileList | File[]) => {
    // Validar todas las imágenes
    const validation = ImageValidator.validateMultiple(Array.from(files));
    if (!validation.isValid) {
      setError(validation.errors[0]);
      return;
    }

    const imageFiles: ImageFile[] = Array.from(files).map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      sku: SKUNormalizer.extractFromFilename(file.name),
    }));

    setImages(imageFiles);
    onImagesSelected(imageFiles);
    setError(null);
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      if (disabled) return;

      const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith('image/'));

      if (files.length === 0) {
        setError('No se detectaron imágenes válidas');
        return;
      }

      processFiles(files);
    },
    [disabled]
  );

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    setImages(newImages);
    onImagesSelected(newImages);
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
          <Images className="w-5 h-5 text-purple-600" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-900">Imágenes de productos</h3>
          <p className="text-sm text-slate-600">
            Nombra las imágenes con el SKU del producto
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
          'hover:border-purple-400 hover:bg-purple-50/50 cursor-pointer group',
          isDragging && 'border-purple-500 bg-purple-50 scale-[1.02]',
          disabled && 'opacity-50 cursor-not-allowed',
          error && 'border-red-300 bg-red-50/50',
          !error && images.length === 0 && 'border-slate-300',
          images.length > 0 && 'border-purple-400 bg-purple-50/30'
        )}
      >
        <input
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          multiple
          onChange={(e) => {
            if (e.target.files) processFiles(e.target.files);
          }}
          disabled={disabled}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          id="images-upload"
        />

        <label htmlFor="images-upload" className="flex flex-col items-center justify-center py-12 px-6 cursor-pointer">
          {images.length > 0 ? (
            <div className="text-center w-full">
              <div className="w-16 h-16 rounded-full bg-purple-500 mx-auto mb-4 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-white" />
              </div>
              <p className="text-lg font-semibold text-purple-700 mb-1">
                {images.length} {images.length === 1 ? 'imagen cargada' : 'imágenes cargadas'}
              </p>
              <p className="text-sm text-slate-600 mb-3">Haz clic o arrastra para agregar más</p>
            </div>
          ) : (
            <>
              <div
                className={cn(
                  'w-16 h-16 rounded-full mb-4 flex items-center justify-center transition-all',
                  'group-hover:scale-110',
                  isDragging ? 'bg-purple-500' : 'bg-slate-100'
                )}
              >
                <Upload className={cn('w-8 h-8', isDragging ? 'text-white' : 'text-slate-600')} />
              </div>
              <p className="text-lg font-semibold text-slate-900 mb-1">
                {isDragging ? '¡Suelta las imágenes aquí!' : 'Arrastra tus imágenes aquí'}
              </p>
              <p className="text-sm text-slate-600 mb-3">o haz clic para seleccionar</p>
              <div className="bg-slate-100 rounded-lg px-4 py-2">
                <p className="text-xs text-slate-600">
                  💡 <strong>Tip:</strong> Nombra cada imagen con el SKU del producto
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Ejemplo: <code className="bg-white px-1 rounded">REF-12345.jpg</code>
                </p>
              </div>
            </>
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

      {/* Images Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {images.map((img, index) => (
            <div
              key={index}
              className="relative group rounded-lg overflow-hidden border-2 border-slate-200 hover:border-purple-400 transition-colors"
            >
              <div className="aspect-square relative bg-slate-100">
                <Image src={img.preview} alt={img.sku} fill className="object-cover" />
              </div>
              <div className="p-2 bg-white">
                <p className="text-xs font-medium text-slate-900 truncate">{img.sku}</p>
              </div>
              <button
                type="button"
                onClick={() => removeImage(index)}
                className="absolute top-1 right-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
