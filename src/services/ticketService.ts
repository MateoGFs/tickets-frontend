import api from './api';
import type { ApiResponse } from '../types/auth';
import type { TicketResponse } from '../types/ticket';
import type { Priority } from '../types/ticket';

export interface CreateTicketDto {
  titulo: string;
  descripcion: string;
  prioridad: Priority;
  categoriaId: number | null;
}

export const ticketService = {
  /** GET /api/tickets — ADMIN y TECNICO ven todos; USUARIO solo los suyos */
  async findAll(): Promise<TicketResponse[]> {
    const res = await api.get<ApiResponse<TicketResponse[]>>('/tickets');
    return res.data.data;
  },

  /** GET /api/tickets/mis-tickets */
  async findMisTickets(): Promise<TicketResponse[]> {
    const res = await api.get<ApiResponse<TicketResponse[]>>('/tickets/mis-tickets');
    return res.data.data;
  },

  /** GET /api/tickets/sin-asignar — solo ADMIN */
  async findSinAsignar(): Promise<TicketResponse[]> {
    const res = await api.get<ApiResponse<TicketResponse[]>>('/tickets/sin-asignar');
    return res.data.data;
  },

  /** GET /api/tickets/{id} */
  async findById(id: number): Promise<TicketResponse> {
    const res = await api.get<ApiResponse<TicketResponse>>(`/tickets/${id}`);
    return res.data.data;
  },

  /** POST /api/tickets — crea un nuevo ticket */
  async create(data: CreateTicketDto): Promise<TicketResponse> {
    const payload: Record<string, unknown> = {
      titulo: data.titulo,
      descripcion: data.descripcion,
      prioridad: data.prioridad,
    };
    if (data.categoriaId) payload.categoriaId = data.categoriaId;
    const res = await api.post<ApiResponse<TicketResponse>>('/tickets', payload);
    return res.data.data;
  },
};
