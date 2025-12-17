import { getCatalogJobs } from '@/app/actions/catalog-actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Download, Loader2, FileText, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default async function CatalogsPage() {
    const jobs = await getCatalogJobs();

    return (
        <div className="container mx-auto py-8 space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Mis Catálogos</h2>
                    <p className="text-muted-foreground">
                        Descarga tus catálogos generados previamente.
                    </p>
                </div>
                <Link href="/catalog">
                    <Button>Generar Nuevo Catálogo</Button>
                </Link>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {jobs.length === 0 ? (
                    <div className="col-span-full flex flex-col items-center justify-center p-12 bg-white rounded-lg border border-dashed">
                        <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold">No has generado catálogos aún</h3>
                        <p className="text-muted-foreground mb-4">Genera tu primer catálogo para verlo aquí.</p>
                        <Link href="/catalog">
                            <Button variant="outline">Ir a Generar</Button>
                        </Link>
                    </div>
                ) : (
                    jobs.map((job) => (
                        <Card key={job.id}>
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <CardTitle className="text-lg">
                                        Catálogo #{job.id.slice(-6)}
                                    </CardTitle>
                                    <StatusBadge status={job.status} />
                                </div>
                                <CardDescription>
                                    {new Date(job.createdAt).toLocaleDateString()} - {new Date(job.createdAt).toLocaleTimeString()}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {job.status === 'COMPLETED' && job.fileUrl ? (
                                    <Button asChild className="w-full">
                                        <a href={job.fileUrl} download>
                                            <Download className="mr-2 h-4 w-4" /> Descargar PDF
                                        </a>
                                    </Button>
                                ) : job.status === 'FAILED' ? (
                                    <div className="flex items-center text-red-500 text-sm gap-2 bg-red-50 p-2 rounded">
                                        <AlertCircle size={16} />
                                        <span>Error: {job.error || 'Desconocido'}</span>
                                    </div>
                                ) : (
                                    <Button disabled className="w-full">
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Procesando...
                                    </Button>
                                )}
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}

function StatusBadge({ status }: { status: string }) {
    switch (status) {
        case 'PENDING':
            return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">En cola</Badge>;
        case 'PROCESSING':
            return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Procesando</Badge>;
        case 'COMPLETED':
            return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Completado</Badge>;
        case 'FAILED':
            return <Badge variant="destructive">Error</Badge>;
        default:
            return <Badge variant="outline">{status}</Badge>;
    }
}
