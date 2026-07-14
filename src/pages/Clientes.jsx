import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, UserPlus, Eye, Edit, Trash2, X, Phone, MessageSquare, MapPin, Car, Info, Calendar, Users } from 'lucide-react';
import { db } from '../services/db';
import GlassCard from '../components/GlassCard';

const Clientes = () => {
  const navigate = useNavigate();
  const [clientes, setClientes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCliente, setSelectedCliente] = useState(null);
  const [clienteAppointments, setClienteAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, id: null, nome: '' });
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 992);

  useEffect(() => {
    loadClientes();
    
    const handleResize = () => setIsMobile(window.innerWidth <= 992);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const loadClientes = async () => {
    setIsLoading(true);
    const data = await db.getClientes();
    setClientes(data || []);
    setIsLoading(false);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleExcluir = (id, nome) => {
    setDeleteConfirm({ isOpen: true, id, nome });
  };

  const confirmDelete = async () => {
    if (deleteConfirm.id) {
      await db.deleteCliente(deleteConfirm.id);
      setDeleteConfirm({ isOpen: false, id: null, nome: '' });
      loadClientes();
    }
  };

  const handleVisualizar = async (cliente) => {
    setSelectedCliente(cliente);
    // Busca os agendamentos desse cliente para exibir histórico
    const allAgendamentos = await db.getAgendamentos();
    const history = allAgendamentos.filter(a => a.cliente_id === cliente.id);
    setClienteAppointments(history);
  };

  const filteredClientes = clientes.filter(cliente => {
    const term = searchTerm.toLowerCase();
    const veiculoCompleto = `${cliente.marca} ${cliente.modelo}`.toLowerCase();
    return (
      cliente.nome.toLowerCase().includes(term) ||
      cliente.telefone.includes(term) ||
      veiculoCompleto.includes(term) ||
      cliente.placa.toLowerCase().includes(term)
    );
  });

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">Clientes</h1>
          <p className="page-desc">Gerencie e visualize o histórico de proprietários de veículos cadastrados.</p>
        </div>
        
        <Link to="/clientes/novo" className="btn btn-primary">
          <UserPlus size={18} />
          <span>Novo Cliente</span>
        </Link>
      </div>

      <div className="filter-search-container">
        <div className="search-wrapper">
          <Search className="search-icon" />
          <input
            type="text"
            className="input-premium"
            placeholder="Pesquisar por nome, telefone, veículo ou placa..."
            value={searchTerm}
            onChange={handleSearchChange}
          />
        </div>
      </div>

      <GlassCard style={{ padding: 0, overflow: 'hidden' }}>
        {isLoading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            Carregando clientes...
          </div>
        ) : filteredClientes.length === 0 ? (
          <div style={{ padding: '60px 40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            {searchTerm ? 'Nenhum cliente corresponde à sua pesquisa.' : 'Nenhum cliente cadastrado no momento.'}
          </div>
        ) : (
          <>
            {!isMobile && (
              <div className="table-container desktop-only">
              <table className="table-premium">
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>Telefone</th>
                    <th>Veículo</th>
                    <th>Placa</th>
                    <th style={{ textAlign: 'right' }}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredClientes.map((cliente) => (
                    <tr key={cliente.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: 600 }}>{cliente.nome}</span>
                          {cliente.codigo && (
                            <span style={{ fontSize: '0.7rem', background: 'var(--color-primary-dark, rgba(244,180,0,0.2))', color: 'var(--color-primary)', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>
                              {cliente.codigo}
                            </span>
                          )}
                        </div>
                      </td>
                      <td>{cliente.telefone}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Car size={16} style={{ color: 'var(--color-primary)' }} />
                          <span>{cliente.marca} {cliente.modelo}</span>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>({cliente.cor})</span>
                        </div>
                      </td>
                      <td>
                        <span style={{ 
                          fontFamily: 'monospace', 
                          background: 'rgba(255,255,255,0.05)', 
                          padding: '4px 8px', 
                          borderRadius: '4px',
                          border: '1px solid rgba(255,255,255,0.1)',
                          textTransform: 'uppercase',
                          fontSize: '0.85rem'
                        }}>
                          {cliente.placa}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '8px' }}>
                          <button 
                            className="btn btn-secondary btn-icon" 
                            onClick={() => handleVisualizar(cliente)}
                            title="Visualizar Detalhes"
                          >
                            <Eye size={16} />
                          </button>
                          <button 
                            className="btn btn-secondary btn-icon" 
                            onClick={() => navigate(`/clientes/editar/${cliente.id}`)}
                            title="Editar Cliente"
                          >
                            <Edit size={16} />
                          </button>
                          <button 
                            className="btn btn-danger btn-icon" 
                            onClick={() => handleExcluir(cliente.id, cliente.nome)}
                            title="Excluir Cliente"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            )}

            {/* Mobile Cards View */}
            {isMobile && (
              <div className="card-grid mobile-only" style={{ padding: '16px' }}>
              {filteredClientes.map((cliente) => (
                <div key={cliente.id} className="premium-card" style={{ padding: '16px', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <h3 style={{ fontSize: '1.1rem', color: 'var(--text-main)', margin: 0 }}>{cliente.nome}</h3>
                      {cliente.codigo && (
                        <span style={{ fontSize: '0.7rem', background: 'var(--color-primary-dark, rgba(244,180,0,0.2))', color: 'var(--color-primary)', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>
                          {cliente.codigo}
                        </span>
                      )}
                    </div>
                    <span style={{ 
                      fontFamily: 'monospace', 
                      background: 'rgba(255,255,255,0.05)', 
                      padding: '4px 8px', 
                      borderRadius: '4px',
                      border: '1px solid rgba(255,255,255,0.1)',
                      textTransform: 'uppercase',
                      fontSize: '0.75rem'
                    }}>
                      {cliente.placa}
                    </span>
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      <Phone size={14} />
                      {cliente.telefone}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      <Car size={14} style={{ color: 'var(--color-primary)' }} />
                      <span>{cliente.marca} {cliente.modelo} <span style={{ fontSize: '0.8rem' }}>({cliente.cor})</span></span>
                    </div>
                  </div>

                  <div className="card-actions" style={{ marginTop: '8px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                    <button 
                      className="btn btn-secondary" 
                      onClick={() => handleVisualizar(cliente)}
                      style={{ padding: '8px 4px', fontSize: '0.8rem' }}
                    >
                      <Eye size={14} style={{ marginRight: '4px' }} />
                      Ver
                    </button>
                    <button 
                      className="btn btn-secondary" 
                      onClick={() => navigate(`/clientes/editar/${cliente.id}`)}
                      style={{ padding: '8px 4px', fontSize: '0.8rem' }}
                    >
                      <Edit size={14} style={{ marginRight: '4px' }} />
                      Editar
                    </button>
                    <button 
                      className="btn btn-danger" 
                      onClick={() => handleExcluir(cliente.id, cliente.nome)}
                      style={{ padding: '8px 4px', fontSize: '0.8rem' }}
                    >
                      <Trash2 size={14} style={{ marginRight: '4px' }} />
                      Excluir
                    </button>
                  </div>
                </div>
              ))}
            </div>
            )}
          </>
        )}
      </GlassCard>

      {/* Modal de Detalhes do Cliente */}
      {selectedCliente && (
        <div className="modal-overlay" onClick={() => setSelectedCliente(null)}>
          <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Users size={22} style={{ color: 'var(--color-primary)' }} />
                Detalhes do Cliente
              </h2>
              <button className="modal-close" onClick={() => setSelectedCliente(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="modal-grid">
              {/* Informações Pessoais */}
              <div className="modal-section">
                <h3 className="modal-section-title">Informações Pessoais</h3>
                
                <div className="modal-item">
                  <label>Código do Cliente</label>
                  <span style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{selectedCliente.codigo || 'Não gerado'}</span>
                </div>

                <div className="modal-item">
                  <label>Nome Completo</label>
                  <span>{selectedCliente.nome}</span>
                </div>

                <div className="modal-item">
                  <label>Telefone / WhatsApp</label>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Phone size={14} style={{ color: 'var(--color-primary)' }} />
                    {selectedCliente.telefone}
                    {selectedCliente.whatsapp && (
                      <span style={{ color: '#25D366', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                        <MessageSquare size={12} fill="#25D366" /> WhatsApp
                      </span>
                    )}
                  </span>
                </div>

                <div className="modal-item">
                  <label>CPF</label>
                  <span>{selectedCliente.cpf || 'Não informado'}</span>
                </div>

                <div className="modal-item">
                  <label>E-mail</label>
                  <span>{selectedCliente.email || 'Não informado'}</span>
                </div>

                <div className="modal-item">
                  <label>Endereço</label>
                  <span style={{ display: 'flex', alignItems: 'flex-start', gap: '4px', fontSize: '0.9rem' }}>
                    <MapPin size={14} style={{ color: 'var(--color-primary)', marginTop: '3px', flexShrink: 0 }} />
                    {selectedCliente.endereco || 'Não cadastrado'}
                  </span>
                </div>
              </div>

              {/* Informações do Veículo */}
              <div className="modal-section">
                <h3 className="modal-section-title">Veículo Cadastrado</h3>
                
                <div className="modal-item">
                  <label>Marca & Modelo</label>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Car size={16} style={{ color: 'var(--color-primary)' }} />
                    {selectedCliente.marca} {selectedCliente.modelo}
                  </span>
                </div>

                <div className="modal-item">
                  <label>Ano de Fabricação</label>
                  <span>{selectedCliente.ano || 'Não informado'}</span>
                </div>

                <div className="modal-item">
                  <label>Cor do Veículo</label>
                  <span>{selectedCliente.cor || 'Não informado'}</span>
                </div>

                <div className="modal-item">
                  <label>Placa</label>
                  <span style={{ 
                    fontFamily: 'monospace', 
                    background: 'rgba(255,255,255,0.05)', 
                    padding: '3px 8px', 
                    borderRadius: '4px',
                    border: '1px solid rgba(255,255,255,0.1)',
                    width: 'fit-content',
                    textTransform: 'uppercase'
                  }}>
                    {selectedCliente.placa}
                  </span>
                </div>

                {selectedCliente.observacoes && (
                  <div className="modal-item">
                    <label>Observações do Veículo</label>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontStyle: 'italic', background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '6px' }}>
                      "{selectedCliente.observacoes}"
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Histórico de Serviços */}
            <div className="modal-section" style={{ marginTop: '10px' }}>
              <h3 className="modal-section-title">Histórico de Agendamentos</h3>
              {clienteAppointments.length === 0 ? (
                <div style={{ padding: '16px', background: 'rgba(0, 0, 0, 0.15)', borderRadius: '8px', color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center' }}>
                  Nenhum serviço agendado ou realizado para este cliente.
                </div>
              ) : (
                <div className="table-container" style={{ maxHeight: '180px', overflowY: 'auto' }}>
                  <table className="table-premium" style={{ fontSize: '0.85rem' }}>
                    <thead>
                      <tr>
                        <th>Serviço</th>
                        <th>Data</th>
                        <th>Hora</th>
                        <th>Valor</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {clienteAppointments.map((app) => (
                        <tr key={app.id}>
                          <td style={{ fontWeight: 600 }}>{app.servico}</td>
                          <td>{app.data ? new Date(app.data + 'T00:00:00').toLocaleDateString('pt-BR') : '-'}</td>
                          <td>{app.hora || '-'}</td>
                          <td style={{ color: 'var(--color-primary)' }}>
                            {Number(app.valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                          </td>
                          <td>
                            <span className={`badge badge-${app.status.toLowerCase()}`}>
                              {app.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
              <button className="btn btn-secondary" onClick={() => setSelectedCliente(null)}>
                Fechar Detalhes
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal de Confirmação de Exclusão */}
      {deleteConfirm.isOpen && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm({ isOpen: false, id: null, nome: '' })}>
          <div className="modal-content glass-panel animate-fade-in" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px', padding: '30px', textAlign: 'center' }}>
            <div style={{ color: 'var(--color-danger)', marginBottom: '16px' }}>
              <Trash2 size={48} style={{ margin: '0 auto' }} />
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '12px', color: 'var(--text-main)' }}>Excluir Cliente?</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '24px', lineHeight: '1.5' }}>
              Tem certeza que deseja excluir o cliente <strong>"{deleteConfirm.nome}"</strong>? Todos os agendamentos vinculados a ele também serão removidos permanentemente.
            </p>
            <div className="modal-actions-group">
              <button className="btn btn-secondary" onClick={() => setDeleteConfirm({ isOpen: false, id: null, nome: '' })} style={{ flex: 1 }}>
                Cancelar
              </button>
              <button className="btn btn-danger" onClick={confirmDelete} style={{ flex: 1 }}>
                Sim, Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Clientes;
