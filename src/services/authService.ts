import api from './api';
import type { ApiResponse, JwtResponse, LoginRequest } from '../types/auth';

export const authService = {
  /**
   * POST /api/auth/login
   * Envía credenciales y retorna el JwtResponse con token + datos del usuario
   */
  async login(credentials: LoginRequest): Promise<JwtResponse> {
    const response = await api.post<ApiResponse<JwtResponse>>(
      '/auth/login',
      credentials
    );
    return response.data.data;
  },

  /**
   * Guarda el token y los datos del usuario en localStorage
   */
  saveSession(jwtResponse: JwtResponse): void {
    localStorage.setItem('token', jwtResponse.token);
    const { token: _token, type: _type, ...user } = jwtResponse;
    localStorage.setItem('user', JSON.stringify(user));
  },

  /**
   * Elimina la sesión del localStorage
   */
  clearSession(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  /**
   * Comprueba si hay sesión activa (token en localStorage)
   */
  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  },

  /**
   * Retorna los datos del usuario guardados en localStorage
   */
  getUser() {
    const raw = localStorage.getItem('user');
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },
};
