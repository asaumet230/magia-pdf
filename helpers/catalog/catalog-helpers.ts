export interface CatalogJob {
  id: string;
  status: string;
  fileUrl: string | null;
  createdAt: Date | string;
}

export const formatCatalogDate = (createdAt: Date | string) =>
  new Date(createdAt).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

export const getCatalogStatusColor = (status: string) => {
  switch (status) {
    case 'COMPLETED':
      return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    case 'PROCESSING':
      return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'PENDING':
      return 'bg-amber-100 text-amber-700 border-amber-200';
    case 'FAILED':
      return 'bg-red-100 text-red-700 border-red-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

export const getCatalogStatusLabel = (status: string) => {
  switch (status) {
    case 'COMPLETED':
      return 'Completado';
    case 'PROCESSING':
      return 'Procesando';
    case 'PENDING':
      return 'En cola';
    case 'FAILED':
      return 'Error';
    default:
      return status;
  }
};
