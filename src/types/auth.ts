export type Role = 'ADMIN' | 'TECNICO' | 'USUARIO';

export interface JwtResponse {
  token: string;
  type: string;
  id: number;
  username: string;
  email: string;
  nombre: string;
  apellido: string;
  role: Role;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  nombre: string;
  apellido: string;
  role: Role;
}
