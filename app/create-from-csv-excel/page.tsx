'use client';

import { useState, type ReactElement } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  FileText,
  Home,
  Image,
  Loader2,
  SlidersHorizontal,
  Sparkles,
  Upload,
} from 'lucide-react';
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

const STEP_ORDER: Step[] = ['upload', 'mapping', 'validation', 'creating'];
const STEP_LABELS: Record<Step, string> = {
  upload: 'Sube tus archivos',
  mapping: 'Revisa columnas',
  validation: 'Valida imágenes',
  creating: 'Generando PDF',
};
const STEP_ICONS: Record<Step, ReactElement> = {
  upload: <Upload className="w-4 h-4" />,
  mapping: <SlidersHorizontal className="w-4 h-4" />,
  validation: <Image className="w-4 h-4" />,
  creating: <Sparkles className="w-4 h-4" />,
};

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

  const showError = async (title: string, text: string) => {
    await Swal.fire({
      icon: 'error',
      title,
      text,
    });
  };

  const getStepIndex = (value: Step) => STEP_ORDER.indexOf(value);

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
        await showError('Error al analizar archivo', response.error ?? 'Error desconocido');
        return;
      }

      setParsedData(response.data!.parsedData);
      setColumnMapping(response.data!.parsedData.detectedColumns);
      setStep('mapping');
    } catch (error) {
      await showError('Error', 'Error al procesar el archivo');
    } finally {
      setLoading(false);
    }
  };

  // Handler: Confirmar mapeo
  const handleConfirmMapping = async (mapping: ColumnMapping) => {
    if (!parsedData || !file) return;

    setColumnMapping(mapping);
    setLoading(true);

    try {
      // Hacer matching de productos e imágenes
      // IMPORTANTE: Pasamos el archivo y el mapping para que se re-parsee con el mapping correcto
      const imageSKUs = images.map((img) => img.sku);
      const response = await matchProductImages({
        file,
        columnMapping: mapping,
        imageSKUs,
      });

      if (!response.success) {
        await showError('Error en matching', response.error ?? 'Error desconocido');
        return;
      }

      setMatchingReport(response.data!.matchingReport);
      setStep('validation');
    } catch (error) {
      await showError('Error', 'Error al hacer matching de imágenes');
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
        await showError('Error al crear catálogo', response.error ?? 'Error desconocido');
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
      await showError('Error', 'Error al crear el catálogo');
      setStep('validation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 relative">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(59,130,246,0.16),transparent_32%),radial-gradient(circle_at_80%_0%,rgba(14,165,233,0.18),transparent_28%),radial-gradient(circle_at_50%_65%,rgba(59,130,246,0.14),transparent_30%)] overflow-hidden" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] bg-size-[140px_140px] overflow-hidden" />

      <div className="relative z-10 container mx-auto px-4 py-12 max-w-6xl space-y-8 overflow-visible">
        {/* Header + Steps */}
        <div className="rounded-3xl border border-slate-200 bg-white/95 shadow-[0_22px_60px_rgba(15,23,42,0.14)] overflow-hidden">
          <div className="bg-linear-to-r from-slate-50 to-slate-100/50 px-6 md:px-8 py-6 border-b border-slate-200">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex flex-col gap-3 flex-1">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-linear-to-br from-sky-500 to-sky-600 flex items-center justify-center shrink-0 shadow-lg shadow-sky-200">
                    <FileText className="w-5 h-5 text-white" />
                  </div>
                  <h1 className="text-2xl md:text-3xl font-semibold text-slate-900">
                    Crear catálogo desde CSV/Excel
                  </h1>
                </div>
                <p className="text-slate-600">
                  Sube tu archivo con productos e imágenes para generar un catálogo en PDF
                </p>
              </div>

              <div className="flex items-center gap-3">
                <Button
                  onClick={() => router.push('/')}
                  className="gap-2 bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200"
                >
                  <Home size={18} />
                  Volver al inicio
                </Button>
              </div>
            </div>
          </div>

          <div className="px-6 md:px-8 py-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-sm font-semibold text-sky-700">Paso a paso</p>
                <h2 className="text-xl font-semibold text-slate-900">
                  Completa estos pasos en orden
                </h2>
              </div>
              <span className="text-sm text-slate-500">
                Paso {getStepIndex(step) + 1} de {STEP_ORDER.length}
              </span>
            </div>

            <div className="flex items-center justify-center gap-6 max-w-5xl mx-auto">
              {STEP_ORDER.map((s, index) => {
                const isActive = step === s;
                const isComplete = getStepIndex(step) > index;

                return (
                  <div key={s} className="flex items-center gap-6 flex-1">
                    <div className="flex flex-col items-center gap-3 min-w-[110px]">
                      <div
                        className={`w-14 h-14 rounded-full flex items-center justify-center text-base font-semibold border-2 ${isActive
                          ? 'bg-sky-500 text-white border-sky-500 shadow-lg shadow-sky-200'
                          : isComplete
                            ? 'bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-200'
                            : 'bg-white text-slate-600 border-slate-200'
                          }`}
                      >
                        {index + 1}
                      </div>
                      <p
                        className={`text-sm font-semibold text-center flex items-center gap-2 ${isActive
                          ? 'text-sky-700'
                          : isComplete
                            ? 'text-emerald-700'
                            : 'text-slate-600'
                          }`}
                      >
                        <span>{STEP_ICONS[s]}</span>
                        {STEP_LABELS[s]}
                      </p>
                    </div>

                    {index < STEP_ORDER.length - 1 && (
                      <div className="flex-1 flex items-center">
                        <div
                          className={`h-2 w-full rounded-full ${isComplete ? 'bg-emerald-500' : 'bg-slate-200'
                            }`}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white/95 rounded-3xl shadow-lg border border-slate-200 p-8">
          {/* Step 1: Upload */}
          {step === 'upload' && (
            <div className="space-y-6">
              {/* Catalog Name */}
              <div>
                <label className="block text-base md:text-lg font-bold text-slate-900 mb-2">
                  Nombre del catálogo
                </label>
                <input
                  type="text"
                  value={catalogName}
                  onChange={(e) => setCatalogName(e.target.value)}
                  placeholder="Mi Catálogo 2025"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                <p className="mt-2 text-sm md:text-base  text-slate-600">
                  Este nombre aparecerá como título principal en tu catálogo.
                </p>
              </div>

              <FileDropzone onFileSelected={handleFileSelected} />
              <ImageDropzone onImagesSelected={handleImagesSelected} />

              <div className="flex justify-center">
                <Button
                  onClick={handleAnalyzeFile}
                  disabled={!file || !catalogName || loading}
                  size="lg"
                  className="px-12 py-6 text-lg shadow-lg shadow-sky-200"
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
                previewData={parsedData.products.slice(0, 5)}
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
