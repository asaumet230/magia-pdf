'use client';

import { useState, useEffect } from 'react';
import { ExternalLink, Trash2, Calendar, Package } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getSessions, deleteSession } from '@/app/actions/database-actions';
import { Pagination } from '../Pagination';

export function SessionsList() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    loadSessions(currentPage);
  }, [currentPage]);

  const loadSessions = async (page: number) => {
    setLoading(true);
    const data = await getSessions(page);
    setSessions(data.sessions);
    setTotalPages(data.totalPages);
    setLoading(false);
  };

  const handleDelete = async (sessionId: string) => {
    if (!confirm('¿Estás seguro de eliminar esta sesión y todos sus productos?')) {
      return;
    }

    const result = await deleteSession(sessionId);
    if (result.success) {
      loadSessions(currentPage);
    }
  };

  if (loading) {
    return <LoadingSkeleton />;
  }

  if (sessions.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="space-y-4">
      {sessions.map((session) => (
        <SessionCard key={session.id} session={session} onDelete={handleDelete} />
      ))}

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}

function SessionCard({ session, onDelete }: any) {
  return (
    <div className="border border-slate-200 rounded-2xl p-5 hover:shadow-[0_12px_50px_rgba(59,130,246,0.08)] transition-shadow bg-white/95">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <a
              href={session.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-lg font-semibold text-slate-900 hover:underline flex items-center gap-1"
            >
              {session.url}
              <ExternalLink size={14} />
            </a>
          </div>

          <div className="flex flex-wrap gap-2 mb-2">
            <Badge variant="outline" className="capitalize border-slate-200 text-slate-700">
              {session.platform}
            </Badge>
            <Badge
              variant={session.status === 'success' ? 'default' : 'destructive'}
              className={session.status === 'success' ? 'bg-emerald-100 text-emerald-800' : ''}
            >
              {session.status}
            </Badge>
          </div>

          <div className="flex flex-wrap gap-4 text-sm text-slate-600">
            <div className="flex items-center gap-1">
              <Package size={14} />
              {session.totalFound} productos
            </div>
            <div className="flex items-center gap-1">
              <Calendar size={14} />
              {new Date(session.createdAt).toLocaleString('es-ES')}
            </div>
          </div>

          {session.errorMessage && (
            <p className="text-sm text-rose-600 mt-2">{session.errorMessage}</p>
          )}
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(session.id)}
          className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
        >
          <Trash2 size={16} />
        </Button>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="border border-slate-200 rounded-2xl p-5 animate-pulse bg-white/80">
          <div className="h-6 bg-slate-200 rounded w-2/3 mb-2"></div>
          <div className="h-4 bg-slate-200 rounded w-1/3 mb-2"></div>
          <div className="h-4 bg-slate-200 rounded w-1/2"></div>
        </div>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-12">
      <Package className="w-16 h-16 mx-auto text-slate-300 mb-4" />
      <h3 className="text-lg font-semibold text-slate-800 mb-2">
        No hay sesiones guardadas
      </h3>
      <p className="text-slate-600">
        Scrapea una tienda para ver el historial aquí
      </p>
    </div>
  );
}
