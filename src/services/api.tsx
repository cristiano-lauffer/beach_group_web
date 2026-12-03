import axios from 'axios';

// Endereço da API C# (perfil "http" do launchSettings.json, o padrão do `dotnet run`).
// Para usar outro endereço, crie um arquivo .env com VITE_API_URL=http://outro-endereco/api
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor: Adiciona o Token JWT no cabeçalho Authorization em cada requisição
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('@BeachGroup:token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor: se a API responder 401 (token ausente ou vencido), limpa a sessão e volta para o login.
// O próprio login também responde 401 quando a senha está errada; nesse caso a tela de login trata o erro.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const ehLogin = error.config?.url?.includes('/login');
    if (error.response?.status === 401 && !ehLogin) {
      localStorage.removeItem('@BeachGroup:token');
      localStorage.removeItem('@BeachGroup:user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Retorna a mensagem de texto que a API mandou junto com o status informado (ex.: 409), ou null
export function mensagemDaApi(err: unknown, status: number): string | null {
  if (axios.isAxiosError(err) && err.response?.status === status && typeof err.response.data === 'string') {
    return err.response.data;
  }
  return null;
}
