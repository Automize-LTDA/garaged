export interface Cliente {
  id?: string;
  codigo?: string;
  nome: string;
  telefone: string;
  whatsapp: string;
  cpf?: string;
  email?: string;
  endereco: string;
  marca: string;
  modelo: string;
  ano: string;
  cor: string;
  placa: string;
  observacoes?: string;
  created_at?: string;
}

export interface Agendamento {
  id?: string;
  cliente_id: string;
  servico: 'Lavagem' | 'Polimento' | 'Cristalização' | 'Higienização' | 'Vitrificação' | 'Outro';
  data: string;
  hora: string;
  valor: number;
  status: 'Agendado' | 'Finalizado' | 'Cancelado';
  observacoes?: string;
  created_at?: string;
  cliente?: Cliente; // Hidratado no front-end
}

export interface Usuario {
  id?: string;
  nome: string;
  username: string;
  senha?: string; // Senha para cadastro/login
  role: 'Administrador' | 'Colaborador';
  created_at?: string;
}
