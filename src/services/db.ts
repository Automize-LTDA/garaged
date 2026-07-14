import { supabase } from './supabaseClient';
import { mockDb } from './mockDb';
import { Cliente, Agendamento, Usuario } from './types';

const isSupabaseConfigured: boolean = !!supabase;

console.log(
  isSupabaseConfigured
    ? '[GARAGED DB] Conectado ao Supabase (TypeScript) com sucesso.'
    : '[GARAGED DB] Supabase não configurado. Utilizando LocalStorage (Mock DB TS).'
);

export const db = {
  // Clientes
  getClientes: async (): Promise<Cliente[]> => {
    let clientsList: Cliente[] = [];
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('clientes')
          .select('*');
        if (error) throw error;
        clientsList = (data as Cliente[]) || [];
      } catch (error) {
        console.error('Erro ao buscar clientes no Supabase, usando LocalStorage:', error);
        clientsList = mockDb.getClientes();
      }
    } else {
      clientsList = mockDb.getClientes();
    }
    
    // Sort by creation date to assign stable sequential codes
    clientsList.sort((a, b) => {
      const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
      const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
      return dateA - dateB;
    });
    
    clientsList = clientsList.map((c, index) => {
      let cod = c.codigo || String(index + 1);
      if (/^\d+$/.test(cod)) {
        cod = cod.padStart(2, '0');
      }
      return { ...c, codigo: cod };
    });
    
    // Final sort by name for UI
    return clientsList.sort((a, b) => a.nome.localeCompare(b.nome));
  },

  getClienteById: async (id: string): Promise<Cliente | null> => {
    const clientes = await db.getClientes();
    return clientes.find(c => c.id === id) || null;
  },

  saveCliente: async (cliente: Cliente): Promise<Cliente> => {
    if (isSupabaseConfigured && supabase) {
      try {
        if (cliente.id) {
          const { data, error } = await supabase
            .from('clientes')
            .update(cliente)
            .eq('id', cliente.id)
            .select()
            .single();
          if (error) throw error;
          return data as Cliente;
        } else {
          // Remove ID se estiver em branco ou indefinido para deixar o Supabase autogerar
          const { id, codigo, ...insertData } = cliente;
          
          let res = await supabase
            .from('clientes')
            .insert([insertData])
            .select()
            .single();
            
          if (res.error) {
             throw res.error;
          }
          return res.data as Cliente;
        }
      } catch (error) {
        console.error('Erro ao salvar cliente no Supabase, usando LocalStorage:', error);
        return mockDb.saveCliente(cliente);
      }
    }
    return mockDb.saveCliente(cliente);
  },

  deleteCliente: async (id: string): Promise<boolean> => {
    if (isSupabaseConfigured && supabase) {
      try {
        // Exclui agendamentos órfãos antes
        await supabase.from('agendamentos').delete().eq('cliente_id', id);
        const { error } = await supabase
          .from('clientes')
          .delete()
          .eq('id', id);
        if (error) throw error;
        return true;
      } catch (error) {
        console.error('Erro ao excluir cliente no Supabase, usando LocalStorage:', error);
        return mockDb.deleteCliente(id);
      }
    }
    return mockDb.deleteCliente(id);
  },

  // Agendamentos
  getAgendamentos: async (): Promise<Agendamento[]> => {
    let agendamentos: Agendamento[] = [];
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('agendamentos')
          .select(`
            *,
            cliente:clientes (*)
          `)
          .order('data', { ascending: true })
          .order('hora', { ascending: true });
        if (error) throw error;
        agendamentos = (data as Agendamento[]) || [];
      } catch (error) {
        console.error('Erro ao buscar agendamentos no Supabase, usando LocalStorage:', error);
        agendamentos = mockDb.getAgendamentos();
      }
    } else {
      agendamentos = mockDb.getAgendamentos();
    }
    
    const allClientes = await db.getClientes();
    const codeMap = new Map(allClientes.map(c => [c.id, c.codigo]));
    return agendamentos.map(a => {
      if (a.cliente && a.cliente.id) {
        a.cliente.codigo = codeMap.get(a.cliente.id) || a.cliente.codigo;
      }
      return a;
    });
  },

  getAgendamentoById: async (id: string): Promise<Agendamento | null> => {
    const allAgendamentos = await db.getAgendamentos();
    return allAgendamentos.find(a => a.id === id) || null;
  },

  saveAgendamento: async (agendamento: Agendamento): Promise<any> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { cliente, ...cleanAgendamento } = agendamento;
        if (cleanAgendamento.id) {
          const { data, error } = await supabase
            .from('agendamentos')
            .update(cleanAgendamento)
            .eq('id', cleanAgendamento.id)
            .select()
            .single();
          if (error) throw error;
          return data;
        } else {
          const { id, ...insertData } = cleanAgendamento;
          const { data, error } = await supabase
            .from('agendamentos')
            .insert([insertData])
            .select()
            .single();
          if (error) throw error;
          return data;
        }
      } catch (error) {
        console.error('Erro ao salvar agendamento no Supabase, usando LocalStorage:', error);
        return mockDb.saveAgendamento(agendamento);
      }
    }
    return mockDb.saveAgendamento(agendamento);
  },

  deleteAgendamento: async (id: string): Promise<boolean> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from('agendamentos')
          .delete()
          .eq('id', id);
        if (error) throw error;
        return true;
      } catch (error) {
        console.error('Erro ao excluir agendamento no Supabase, usando LocalStorage:', error);
        return mockDb.deleteAgendamento(id);
      }
    }
    return mockDb.deleteAgendamento(id);
  },

  // Usuários / Colaboradores
  getUsuarios: async (): Promise<Usuario[]> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('usuarios')
          .select('*')
          .order('nome', { ascending: true });
        if (error) throw error;
        return (data as Usuario[]) || [];
      } catch (error) {
        console.error('Erro ao buscar usuários no Supabase, usando LocalStorage:', error);
        return mockDb.getUsuarios();
      }
    }
    return mockDb.getUsuarios();
  },

  saveUsuario: async (usuario: Usuario): Promise<Usuario> => {
    if (isSupabaseConfigured && supabase) {
      try {
        if (usuario.id) {
          const { data, error } = await supabase
            .from('usuarios')
            .update(usuario)
            .eq('id', usuario.id)
            .select()
            .single();
          if (error) throw error;
          return data as Usuario;
        } else {
          const { id, ...insertData } = usuario;
          const { data, error } = await supabase
            .from('usuarios')
            .insert([insertData])
            .select()
            .single();
          if (error) throw error;
          return data as Usuario;
        }
      } catch (error) {
        console.error('Erro ao salvar usuário no Supabase, usando LocalStorage:', error);
        return mockDb.saveUsuario(usuario);
      }
    }
    return mockDb.saveUsuario(usuario);
  },

  deleteUsuario: async (id: string): Promise<boolean> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from('usuarios')
          .delete()
          .eq('id', id);
        if (error) throw error;
        return true;
      } catch (error) {
        console.error('Erro ao excluir usuário no Supabase, usando LocalStorage:', error);
        return mockDb.deleteUsuario(id);
      }
    }
    return mockDb.deleteUsuario(id);
  },

  login: async (username: string, password: string): Promise<Usuario | null> => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('usuarios')
          .select('*')
          .eq('username', username.trim().toLowerCase())
          .eq('senha', password.trim())
          .maybeSingle();
        if (error) throw error;
        return data as Usuario | null;
      } catch (error) {
        console.error('Erro no login via Supabase, tentando LocalStorage:', error);
        return mockDb.login(username, password);
      }
    }
    return mockDb.login(username, password);
  }
};
