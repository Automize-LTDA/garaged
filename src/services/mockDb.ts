import { Cliente, Agendamento, Usuario } from './types';

const STORAGE_CLIENTES = 'garaged_clientes';
const STORAGE_AGENDAMENTOS = 'garaged_agendamentos';
const STORAGE_USUARIOS = 'garaged_usuarios';

const initialClientes: Cliente[] = [];
const initialAgendamentos: Omit<Agendamento, 'cliente'>[] = [];
const initialUsuarios: Usuario[] = [];

function initializeLocalStorage(): void {
  // Limpa o cache anterior do navegador se ainda contiver os logins de teste "admin" ou "colab"
  const storedUsers = localStorage.getItem(STORAGE_USUARIOS);
  if (storedUsers && (storedUsers.includes('"admin"') || storedUsers.includes('"colab"'))) {
    localStorage.removeItem(STORAGE_USUARIOS);
    localStorage.removeItem(STORAGE_CLIENTES);
    localStorage.removeItem(STORAGE_AGENDAMENTOS);
    localStorage.removeItem('garaged_user'); // Desloga sessão ativa
  }

  if (!localStorage.getItem(STORAGE_CLIENTES)) {
    localStorage.setItem(STORAGE_CLIENTES, JSON.stringify(initialClientes));
  }
  if (!localStorage.getItem(STORAGE_AGENDAMENTOS)) {
    localStorage.setItem(STORAGE_AGENDAMENTOS, JSON.stringify(initialAgendamentos));
  }
  if (!localStorage.getItem(STORAGE_USUARIOS)) {
    localStorage.setItem(STORAGE_USUARIOS, JSON.stringify(initialUsuarios));
  }
}

// Inicializa no momento da importação
initializeLocalStorage();

export const mockDb = {
  getClientes: (): Cliente[] => {
    initializeLocalStorage();
    const stored = localStorage.getItem(STORAGE_CLIENTES);
    return stored ? JSON.parse(stored) : [];
  },

  getClienteById: (id: string): Cliente | null => {
    const clientes = mockDb.getClientes();
    return clientes.find(c => c.id === id) || null;
  },

  saveCliente: (clienteData: Cliente): Cliente => {
    const clientes = mockDb.getClientes();
    if (clienteData.id) {
      // Update
      const index = clientes.findIndex(c => c.id === clienteData.id);
      if (index !== -1) {
        clientes[index] = { ...clientes[index], ...clienteData };
      }
    } else {
      // Insert
      let nextId = 1;
      if (clientes.length > 0) {
        const maxCode = clientes.reduce((max, c) => {
          if (c.codigo) {
            const numStr = String(c.codigo).replace(/\D/g, '');
            if (numStr) {
              const num = parseInt(numStr, 10);
              return !isNaN(num) && num > max ? num : max;
            }
          }
          return max;
        }, 0);
        nextId = maxCode + 1;
      }
      const newCliente: Cliente = {
        ...clienteData,
        id: 'c_' + Math.random().toString(36).substr(2, 9),
        codigo: String(nextId),
        created_at: new Date().toISOString()
      };
      clientes.push(newCliente);
      clienteData = newCliente;
    }
    localStorage.setItem(STORAGE_CLIENTES, JSON.stringify(clientes));
    return clienteData;
  },

  deleteCliente: (id: string): boolean => {
    let clientes = mockDb.getClientes();
    clientes = clientes.filter(c => c.id !== id);
    localStorage.setItem(STORAGE_CLIENTES, JSON.stringify(clientes));

    // Também limpa agendamentos órfãos
    const stored = localStorage.getItem(STORAGE_AGENDAMENTOS);
    if (stored) {
      let agendamentos: Omit<Agendamento, 'cliente'>[] = JSON.parse(stored);
      agendamentos = agendamentos.filter(a => a.cliente_id !== id);
      localStorage.setItem(STORAGE_AGENDAMENTOS, JSON.stringify(agendamentos));
    }
    return true;
  },

  getAgendamentos: (): Agendamento[] => {
    initializeLocalStorage();
    const stored = localStorage.getItem(STORAGE_AGENDAMENTOS);
    const agendamentosRaw: Omit<Agendamento, 'cliente'>[] = stored ? JSON.parse(stored) : [];
    const clientes = mockDb.getClientes();
    
    // Associa dados do cliente no retorno
    return agendamentosRaw.map(a => {
      const cliente = clientes.find(c => c.id === a.cliente_id) || {
        nome: 'Cliente Removido',
        marca: '-',
        modelo: '-',
        placa: '-',
        telefone: '-',
        whatsapp: '-',
        endereco: '-'
      };
      return {
        ...a,
        cliente
      } as Agendamento;
    });
  },

  getAgendamentoById: (id: string): Agendamento | null => {
    const agendamentos = mockDb.getAgendamentos();
    return agendamentos.find(a => a.id === id) || null;
  },

  saveAgendamento: (agendamentoData: Agendamento): Omit<Agendamento, 'cliente'> => {
    initializeLocalStorage();
    const stored = localStorage.getItem(STORAGE_AGENDAMENTOS);
    const agendamentos: Omit<Agendamento, 'cliente'>[] = stored ? JSON.parse(stored) : [];
    
    let saved: Omit<Agendamento, 'cliente'>;
    if (agendamentoData.id) {
      // Update
      const index = agendamentos.findIndex(a => a.id === agendamentoData.id);
      if (index !== -1) {
        // Remove dados hidratados do cliente antes de salvar
        const { cliente, ...cleanData } = agendamentoData;
        agendamentos[index] = { ...agendamentos[index], ...cleanData };
        saved = agendamentos[index];
      } else {
        throw new Error('Agendamento não encontrado para edição.');
      }
    } else {
      // Insert
      const newAgendamento: Omit<Agendamento, 'cliente'> = {
        cliente_id: agendamentoData.cliente_id,
        servico: agendamentoData.servico,
        data: agendamentoData.data,
        hora: agendamentoData.hora,
        valor: Number(agendamentoData.valor),
        status: agendamentoData.status || 'Agendado',
        observacoes: agendamentoData.observacoes || '',
        id: 'a_' + Math.random().toString(36).substr(2, 9),
        created_at: new Date().toISOString()
      };
      agendamentos.push(newAgendamento);
      saved = newAgendamento;
    }
    localStorage.setItem(STORAGE_AGENDAMENTOS, JSON.stringify(agendamentos));
    return saved;
  },

  deleteAgendamento: (id: string): boolean => {
    initializeLocalStorage();
    const stored = localStorage.getItem(STORAGE_AGENDAMENTOS);
    if (stored) {
      let agendamentos: Omit<Agendamento, 'cliente'>[] = JSON.parse(stored);
      agendamentos = agendamentos.filter(a => a.id !== id);
      localStorage.setItem(STORAGE_AGENDAMENTOS, JSON.stringify(agendamentos));
    }
    return true;
  },

  // Usuários
  getUsuarios: (): Usuario[] => {
    initializeLocalStorage();
    const stored = localStorage.getItem(STORAGE_USUARIOS);
    return stored ? JSON.parse(stored) : [];
  },

  saveUsuario: (userData: Usuario): Usuario => {
    initializeLocalStorage();
    const usuarios = mockDb.getUsuarios();
    if (userData.id) {
      const index = usuarios.findIndex(u => u.id === userData.id);
      if (index !== -1) {
        usuarios[index] = { ...usuarios[index], ...userData };
      }
    } else {
      const newUsuario: Usuario = {
        ...userData,
        id: 'u_' + Math.random().toString(36).substr(2, 9),
        created_at: new Date().toISOString()
      };
      usuarios.push(newUsuario);
      userData = newUsuario;
    }
    localStorage.setItem(STORAGE_USUARIOS, JSON.stringify(usuarios));
    return userData;
  },

  deleteUsuario: (id: string): boolean => {
    initializeLocalStorage();
    let usuarios = mockDb.getUsuarios();
    usuarios = usuarios.filter(u => u.id !== id);
    localStorage.setItem(STORAGE_USUARIOS, JSON.stringify(usuarios));
    return true;
  },

  login: (username: string, password: string): Usuario | null => {
    const usuarios = mockDb.getUsuarios();
    const cleanUsername = username.trim().toLowerCase();
    const user = usuarios.find(u => u.username.toLowerCase() === cleanUsername && u.senha === password.trim());
    return user || null;
  }
};
