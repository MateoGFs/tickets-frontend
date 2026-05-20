export type TicketStatus = 'ABIERTO' | 'EN_PROCESO' | 'PENDIENTE' | 'RESUELTO' | 'CERRADO';
export type Priority = 'BAJA' | 'MEDIA' | 'ALTA' | 'CRITICA';

export interface TicketResponse {
  id: number;
  titulo: string;
  descripcion: string;
  status: TicketStatus;
  prioridad: Priority;
  categoriaId: number | null;
  categoriaNombre: string | null;
  creadoPorId: number;
  creadoPorUsername: string;
  asignadoAId: number | null;
  asignadoAUsername: string | null;
  asignadoANombreCompleto: string | null;
  createdAt: string;
  updatedAt: string;
  closedAt: string | null;
}

export interface TicketFilters {
  search: string;
  status: TicketStatus | '';
  prioridad: Priority | '';
  vista: 'todos' | 'mis-tickets' | 'sin-asignar';
}
