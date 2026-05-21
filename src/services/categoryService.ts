import api from './api';
import type { ApiResponse } from '../types/auth';
import type { CategoryResponse } from '../types/category';

export const categoryService = {
  /** GET /api/categorias — accesible para todos los roles autenticados */
  async findAll(): Promise<CategoryResponse[]> {
    const res = await api.get<ApiResponse<CategoryResponse[]>>('/categorias');
    return res.data.data;
  },
};
