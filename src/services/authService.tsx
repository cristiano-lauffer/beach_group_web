import { api } from './api';

export interface LoginRequest {
  email: string;
  senha: string;
}

export interface LoginResponse {
  id: number;
  nome: string;
  email: string;
  token: string;
  admin: string;
}

export interface UsuarioLogado {
  id: number;
  nome: string;
  email: string;
  admin?: string;
}

// Lê o usuário salvo no localStorage pela tela de Login (chave '@BeachGroup:user')
export function getUsuarioLogado(): UsuarioLogado | null {
  const usuarioStorage = localStorage.getItem('@BeachGroup:user');
  if (!usuarioStorage) return null;
  try {
    return JSON.parse(usuarioStorage) as UsuarioLogado;
  } catch {
    return null;
  }
}

export const authService = {
  async login(dados: LoginRequest): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>('/login', dados);
    return response.data;
  },

  logout() {
    localStorage.removeItem('@BeachGroup:token');
    localStorage.removeItem('@BeachGroup:user');
  },
};