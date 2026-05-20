import api from './api';
import type { ApiResponse } from '../types/auth';
import type { TicketResponse } from '../types/ticket';

export const ticketService = {
  /** GET /api/tickets — ADMIN y TECNICO ven todos; USUARIO solo los suyos */
  async findAll(): Promise<TicketResponse[]> {
    const res = await api.get<ApiResponse<TicketResponse[]>>('/tickets');
    return res.data.data;
  },

  /** GET /api/tickets/mis-tickets — tickets propios (USUARIO) o asignados (TECNICO) */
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
};
