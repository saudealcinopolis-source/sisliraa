export type Role = 'admin' | 'gestor' | 'usuario';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  municipioId?: string;
  gestorId?: string;
  createdAt: string;
}

export interface Municipio {
  id: string;
  nome: string;
  estado: string;
  createdAt: string;
}

export interface LiraFile {
  id: string;
  municipioId: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  data: string; // base64
  uploadedBy: string;
  uploadedAt: string;
  status: 'pendente' | 'enviado' | 'aprovado';
  periodo: string; // ex: "2024-Q1"
}

export interface Notification {
  id: string;
  userId: string;
  municipioId?: string;
  message: string;
  type: 'aviso' | 'sucesso' | 'alerta';
  read: boolean;
  createdAt: string;
}

export interface PeriodoLira {
  id: string;
  nome: string;
  dataInicio: string;
  dataLimite: string;
  ativo: boolean;
}
