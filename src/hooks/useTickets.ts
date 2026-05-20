import { useState, useEffect, useMemo, useCallback } from 'react';
import { ticketService } from '../services/ticketService';
import type { TicketResponse, TicketFilters } from '../types/ticket';
import { useAuth } from '../context/AuthContext';

const DEFAULT_FILTERS: TicketFilters = {
  search: '',
  status: '',
  prioridad: '',
  vista: 'todos',
};

export function useTickets() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<TicketResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState<TicketFilters>({
    ...DEFAULT_FILTERS,
    // USUARIO empieza en "mis tickets" por defecto
    vista: user?.role === 'USUARIO' ? 'mis-tickets' : 'todos',
  });

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      let data: TicketResponse[];
      if (filters.vista === 'mis-tickets') {
        data = await ticketService.findMisTickets();
      } else if (filters.vista === 'sin-asignar') {
        data = await ticketService.findSinAsignar();
      } else {
        data = await ticketService.findAll();
      }
      setTickets(data);
    } catch {
      setError('No se pudieron cargar los tickets. Verifica la conexión con el backend.');
    } finally {
      setLoading(false);
    }
  }, [filters.vista]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  // Filtrado client-side por búsqueda de texto, estado y prioridad
  const filtered = useMemo(() => {
    return tickets.filter((t) => {
      const matchSearch =
        !filters.search ||
        t.titulo.toLowerCase().includes(filters.search.toLowerCase()) ||
        t.creadoPorUsername.toLowerCase().includes(filters.search.toLowerCase()) ||
        (t.categoriaNombre?.toLowerCase().includes(filters.search.toLowerCase()) ?? false);

      const matchStatus = !filters.status || t.status === filters.status;
      const matchPriority = !filters.prioridad || t.prioridad === filters.prioridad;

      return matchSearch && matchStatus && matchPriority;
    });
  }, [tickets, filters.search, filters.status, filters.prioridad]);

  // Estadísticas rápidas
  const stats = useMemo(() => ({
    total: tickets.length,
    abiertos: tickets.filter((t) => t.status === 'ABIERTO').length,
    enProceso: tickets.filter((t) => t.status === 'EN_PROCESO').length,
    pendientes: tickets.filter((t) => t.status === 'PENDIENTE').length,
    resueltos: tickets.filter((t) => t.status === 'RESUELTO').length,
    criticos: tickets.filter((t) => t.prioridad === 'CRITICA').length,
  }), [tickets]);

  const updateFilter = useCallback(
    <K extends keyof TicketFilters>(key: K, value: TicketFilters[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const resetFilters = useCallback(() => {
    setFilters({
      ...DEFAULT_FILTERS,
      vista: user?.role === 'USUARIO' ? 'mis-tickets' : 'todos',
    });
  }, [user]);

  return {
    tickets: filtered,
    totalSinFiltro: tickets.length,
    loading,
    error,
    filters,
    stats,
    updateFilter,
    resetFilters,
    refresh: fetchTickets,
  };
}
