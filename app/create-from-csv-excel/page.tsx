'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  FileDropzone,
  ImageDropzone,
  ColumnMapper,
  ValidationReport,
  ProductPreview,
  ImageFile,
} from '@/components/csv-catalog';
import { parseCSVFile, matchProductImages, createCSVCatalog } from '@/app/actions/csv-catalog-actions';
import { ParsedData, ColumnMapping } from '@/lib/parsers/interfaces/IFileParser';
import { MatchingReport } from '@/lib/matchers/interfaces/ISKUMatcher';
import Swal from 'sweetalert2';

type Step = 'upload' | 'mapping' | 'validation' | 'creating';

export default function CreateFromCSVPage() {
  const router = useRouter();

  // State
  const [step, setStep] = useState<Step>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [images, setImages] = useState<ImageFile[]>([]);
  const [parsedData, setParsedData] = useState<ParsedData | null>(null);
  const [columnMapping, setColumnMapping] = useState<ColumnMapping | null>(null);
  const [matchingReport, setMatchingReport] = useState<MatchingReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [catalogName, setCatalogName] = useState('');

  // Handler: Archivo seleccionado
  const handleFileSelected = (selectedFile: File) => {
    setFile(selectedFile);
    // Auto-generar nombre de catálogo
    if (!catalogName) {
      const name = selectedFile.name.replace(/\.(csv|xlsx|xls)$/i, '');
      setCatalogName(name);
    }
  };

  // Handler: Imágenes seleccionadas
  const handleImagesSelected = (selectedImages: ImageFile[]) => {
    setImages(selectedImages);
  };

  // Handler: Analizar archivo
  const handleAnalyzeFile = async () => {
    if (!file) return;

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await parseCSVFile(formData);

      if (!response.success) {
        await Swal.fire({
          icon: 'error',
          title: 'Error al analizar archivo',
          text: response.error,
        });
        return;
      }

      setParsedData(response.data!.parsedData);
      setColumnMapping(response.data!.parsedData.detectedColumns);
      setStep('mapping');
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al procesar el archivo',
      });
    } finally {
      setLoading(false);
    }
  };

  // Handler: Confirmar mapeo
  const handleConfirmMapping = async (mapping: ColumnMapping) => {
    if (!parsedData) return;

    setColumnMapping(mapping);
    setLoading(true);

    try {
      // Hacer matching de productos e imágenes
      const imageSKUs = images.map((img) => img.sku);
      const response = await matchProductImages({
        products: parsedData.products,
        imageSKUs,
      });

      if (!response.success) {
        await Swal.fire({
          icon: 'error',
          title: 'Error en matching',
          text: response.error,
        });
        return;
      }

      setMatchingReport(response.data!.matchingReport);
      setStep('validation');
    } catch (error) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al hacer matching de imágenes',
      });
    } finally {
      setLoading(false);
    }
  };

  // Handler: Confirmar y crear catálogo
  const handleCreateCatalog = async () => {
    if (!file || !columnMapping || !catalogName) return;

    setStep('creating');
    setLoading(true);

    try {
      // Preparar FormData
      const formData = new FormData();
      formData.append('file', file);
      formData.append('catalogName', catalogName);
      formData.append('columnMapping', JSON.stringify(columnMapping));
      formData.append('imageCount', images.length.toString());

      // Agregar imágenes
      images.forEach((img, index) => {
        formData.append(`image_${index}`, img.file);
        formData.append(`imageSKU_${index}`, img.sku);
      });

      // Crear catálogo
      const response = await createCSVCatalog(formData);

      if (!response.success) {
        await Swal.fire({
          icon: 'error',
          title: 'Error al crear catálogo',
          text: response.error,
        });
        setStep('validation');
        return;
      }

      // Success!
      await Swal.fire({
        icon: 'success',
        title: '¡Catálogo creado!',
        html: `
          <p>Se crearon <strong>${response.data!.totalProducts}</strong> productos</p>
          <p>con <strong>${response.data!.totalImagesUploaded}</strong> imágenes</p>
        `,
        confirmButtonText: 'Ver catálogo',
      });

      // Redirigir al catálogo
      router.push(`/catalog/${response.data!.catalogId}`);
    } catch (error) {
      console.error('Error creating catalog:', error);
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al crear el catálogo',
      });
      setStep('validation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 via-white to-sky-50">
      <div className="max-w-5xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-8">
          <Button variant="ghost" onClick={() => router.push('/')} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver
          </Button>
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Crear catálogo desde CSV/Excel</h1>
          <p className="text-lg text-slate-600">
            Sube tu archivo con productos e imágenes para generar un catálogo en PDF
          </p>
        </div>

        {/* Steps Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between max-w-2xl mx-auto">
            {['upload', 'mapping', 'validation', 'creating'].map((s, index) => (
              <div key={s} className="flex items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                    step === s
                      ? 'bg-sky-500 text-white'
                      : ['upload', 'mapping', 'validation', 'creating'].indexOf(step) >
                          index
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {index + 1}
                </div>
                {index < 3 && (
                  <div
                    className={`w-16 h-1 mx-2 ${
                      ['upload', 'mapping', 'validation', 'creating'].indexOf(step) >
                      index
                        ? 'bg-emerald-500'
                        : 'bg-slate-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-8">
          {/* Step 1: Upload */}
          {step === 'upload' && (
            <div className="space-y-6">
              {/* Catalog Name */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Nombre del catálogo
                </label>
                <input
                  type="text"
                  value={catalogName}
                  onChange={(e) => setCatalogName(e.target.value)}
                  placeholder="Mi Catálogo 2025"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <FileDropzone onFileSelected={handleFileSelected} />
              <ImageDropzone onImagesSelected={handleImagesSelected} />

              <div className="flex justify-end">
                <Button
                  onClick={handleAnalyzeFile}
                  disabled={!file || !catalogName || loading}
                  size="lg"
                  className="px-8"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Analizando...
                    </>
                  ) : (
                    'Analizar archivo'
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Mapping */}
          {step === 'mapping' && parsedData && columnMapping && (
            <div className="space-y-6">
              <ProductPreview products={parsedData.products} limit={5} />
              <ColumnMapper
                detectedMapping={columnMapping}
                rawHeaders={parsedData.rawHeaders}
                onConfirm={handleConfirmMapping}
                onCancel={() => setStep('upload')}
              />
            </div>
          )}

          {/* Step 3: Validation */}
          {step === 'validation' && matchingReport && (
            <ValidationReport
              matchingReport={matchingReport}
              onContinue={handleCreateCatalog}
              onCancel={() => setStep('upload')}
            />
          )}

          {/* Step 4: Creating */}
          {step === 'creating' && (
            <div className="py-12 text-center">
              <Loader2 className="w-16 h-16 animate-spin text-sky-500 mx-auto mb-4" />
              <h3 className="text-2xl font-semibold text-slate-900 mb-2">
                Creando tu catálogo...
              </h3>
              <p className="text-slate-600">Subiendo imágenes y generando PDF</p>
              <p className="text-sm text-slate-500 mt-2">Esto puede tardar unos minutos</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
