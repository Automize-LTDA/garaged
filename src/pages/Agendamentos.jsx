import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarPlus, Check, X as CancelIcon, Edit, Trash2, Calendar, Clock, DollarSign, Car } from 'lucide-react';
import { db } from '../services/db';
import GlassCard from '../components/GlassCard';

const Agendamentos = () => {
  const navigate = useNavigate();
  const [agendamentos, setAgendamentos] = useState([]);
  const [filter, setFilter] = useState('todos'); // 'hoje', 'amanha', 'semana', 'todos'
  const [isLoading, setIsLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, id: null });
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 992);

  useEffect(() => {
    loadAgendamentos();
    
    const handleResize = () => setIsMobile(window.innerWidth <= 992);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const loadAgendamentos = async () => {
    setIsLoading(true);
    const data = await db.getAgendamentos();
    setAgendamentos(data || []);
    setIsLoading(false);
  };

  const handleStatusChange = async (id, newStatus) => {
    const appToUpdate = agendamentos.find(a => a.id === id);
    if (appToUpdate) {
      const updated = { ...appToUpdate, status: newStatus };
      await db.saveAgendamento(updated);
      
      if (newStatus === 'Finalizado') {
        const cliente = appToUpdate.cliente;
        
        const text = encodeURIComponent(
          `Olá, ${cliente.nome}! 👋\n\nTemos uma ótima notícia: o serviço realizado no seu veículo foi finalizado com sucesso. 🚘✨\n\n🛠️ Serviço: ${appToUpdate.servico}\n🚗 Veículo: ${cliente.marca} ${cliente.modelo}\n✅ Status: Pronto para retirada\n\nSeu veículo já está disponível na GARAGED. Entre em contato conosco caso precise de alguma informação adicional.\n\nAgradecemos pela confiança! 🤝`
        );
        
        const num = cliente.whatsapp || cliente.telefone;
        if (num) {
          const cleanedPhone = num.replace(/\D/g, '');
          const phoneWithCountry = cleanedPhone.startsWith('55') || cleanedPhone.length > 11
            ? cleanedPhone 
            : '55' + cleanedPhone;
            
          const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
          const whatsappUrl = isMobileDevice 
            ? `whatsapp://send?phone=${phoneWithCountry}&text=${text}`
            : `https://web.whatsapp.com/send?phone=${phoneWithCountry}&text=${text}`;
            
          window.open(whatsappUrl, '_blank');
        }
      }
      
      loadAgendamentos();
    }
  };

  const handleExcluir = (id) => {
    setDeleteConfirm({ isOpen: true, id });
  };

  const confirmDelete = async () => {
    if (deleteConfirm.id) {
      await db.deleteAgendamento(deleteConfirm.id);
      setDeleteConfirm({ isOpen: false, id: null });
      loadAgendamentos();
    }
  };

  // Helper date filtering logic
  const getFilteredAgendamentos = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    const nextWeekStr = nextWeek.toISOString().split('T')[0];

    return agendamentos.filter(item => {
      if (filter === 'hoje') {
        return item.data === todayStr;
      } else if (filter === 'amanha') {
        return item.data === tomorrowStr;
      } else if (filter === 'semana') {
        // Intervalo de hoje até hoje + 7 dias
        return item.data >= todayStr && item.data <= nextWeekStr;
      }
      return true; // todos
    });
  };

  const filteredData = getFilteredAgendamentos();

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">Agendamentos</h1>
          <p className="page-desc">Consulte a programação completa, filtre por datas e controle o andamento dos serviços.</p>
        </div>
        
        <Link to="/agendamentos/novo" className="btn btn-primary">
          <CalendarPlus size={18} />
          <span>Novo Agendamento</span>
        </Link>
      </div>

      <div className="filter-search-container">
        <div className="filter-group">
          <button 
            className={`filter-btn ${filter === 'hoje' ? 'active' : ''}`}
            onClick={() => setFilter('hoje')}
          >
            Hoje
          </button>
          <button 
            className={`filter-btn ${filter === 'amanha' ? 'active' : ''}`}
            onClick={() => setFilter('amanha')}
          >
            Amanhã
          </button>
          <button 
            className={`filter-btn ${filter === 'semana' ? 'active' : ''}`}
            onClick={() => setFilter('semana')}
          >
            Semana
          </button>
          <button 
            className={`filter-btn ${filter === 'todos' ? 'active' : ''}`}
            onClick={() => setFilter('todos')}
          >
            Todos
          </button>
        </div>
      </div>

      <GlassCard style={{ padding: 0, overflow: 'hidden' }}>
        {isLoading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            Carregando agendamentos...
          </div>
        ) : filteredData.length === 0 ? (
          <div style={{ padding: '60px 40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            Não há agendamentos para o filtro selecionado.
          </div>
        ) : (
          <>
            {!isMobile && (
              <div className="table-container desktop-only">
              <table className="table-premium">
                <thead>
                  <tr>
                    <th>Cliente / Veículo</th>
                    <th>Serviço</th>
                    <th>Data</th>
                    <th>Hora</th>
                    <th>Valor</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div>
                          <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                            {item.cliente.nome}
                            {item.cliente.codigo && (
                              <span style={{ fontSize: '0.7rem', background: 'var(--color-primary-dark, rgba(244,180,0,0.2))', color: 'var(--color-primary)', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>
                                {item.cliente.codigo}
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                            <Car size={12} style={{ color: 'var(--color-primary)' }} />
                            {item.cliente.marca} {item.cliente.modelo} 
                            <span style={{ fontFamily: 'monospace', opacity: 0.8 }}>({item.cliente.placa})</span>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontWeight: 500 }}>{item.servico}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Calendar size={14} style={{ color: 'var(--text-muted)' }} />
                          {item.data ? new Date(item.data + 'T00:00:00').toLocaleDateString('pt-BR') : '-'}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Clock size={14} style={{ color: 'var(--text-muted)' }} />
                          {item.hora || '-'}
                        </div>
                      </td>
                      <td style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                        {Number(item.valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </td>
                      <td>
                        <span className={`badge badge-${item.status.toLowerCase()}`}>
                          {item.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '8px' }}>
                          {item.status === 'Agendado' && (
                            <>
                              <button 
                                className="btn btn-success btn-icon" 
                                onClick={() => handleStatusChange(item.id, 'Finalizado')}
                                title="Finalizar Serviço"
                              >
                                <Check size={16} />
                              </button>
                              <button 
                                className="btn btn-danger btn-icon" 
                                onClick={() => handleStatusChange(item.id, 'Cancelado')}
                                title="Cancelar Serviço"
                              >
                                <CancelIcon size={16} />
                              </button>
                            </>
                          )}
                          <button 
                            className="btn btn-secondary btn-icon" 
                            onClick={() => navigate(`/agendamentos/editar/${item.id}`)}
                            title="Editar Agendamento"
                          >
                            <Edit size={16} />
                          </button>
                          <button 
                            className="btn btn-danger btn-icon" 
                            onClick={() => handleExcluir(item.id)}
                            title="Excluir Agendamento"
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
              {filteredData.map((item) => (
                <div key={item.id} className="premium-card" style={{ padding: '16px', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <h3 style={{ fontSize: '1.1rem', color: 'var(--text-main)', margin: 0 }}>{item.cliente.nome}</h3>
                        {item.cliente.codigo && (
                          <span style={{ fontSize: '0.7rem', background: 'var(--color-primary-dark, rgba(244,180,0,0.2))', color: 'var(--color-primary)', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>
                            {item.cliente.codigo}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                        <Car size={12} style={{ color: 'var(--color-primary)' }} />
                        {item.cliente.marca} {item.cliente.modelo} 
                        <span style={{ fontFamily: 'monospace', opacity: 0.8 }}>({item.cliente.placa})</span>
                      </div>
                    </div>
                    <span className={`badge badge-${item.status.toLowerCase()}`}>
                      {item.status}
                    </span>
                  </div>

                  <div style={{ marginTop: '8px', padding: '12px', background: 'rgba(0, 0, 0, 0.2)', borderRadius: '8px' }}>
                    <div style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '8px' }}>{item.servico}</div>
                    
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Calendar size={14} />
                        {item.data ? new Date(item.data + 'T00:00:00').toLocaleDateString('pt-BR') : '-'}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Clock size={14} />
                        {item.hora || '-'}
                      </div>
                    </div>
                    
                    <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.05)', color: 'var(--color-primary)', fontWeight: 600, fontSize: '1rem' }}>
                      {Number(item.valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </div>
                  </div>

                  <div className="card-actions" style={{ marginTop: '8px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(80px, 1fr))', gap: '8px' }}>
                    {item.status === 'Agendado' && (
                      <>
                        <button 
                          className="btn btn-success" 
                          onClick={() => handleStatusChange(item.id, 'Finalizado')}
                          style={{ padding: '8px 4px', fontSize: '0.8rem' }}
                        >
                          <Check size={14} style={{ marginRight: '4px' }} /> Finalizar
                        </button>
                        <button 
                          className="btn btn-danger" 
                          onClick={() => handleStatusChange(item.id, 'Cancelado')}
                          style={{ padding: '8px 4px', fontSize: '0.8rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--color-danger)', border: '1px solid rgba(239, 68, 68, 0.2)' }}
                        >
                          <CancelIcon size={14} style={{ marginRight: '4px' }} /> Cancelar
                        </button>
                      </>
                    )}
                    <button 
                      className="btn btn-secondary" 
                      onClick={() => navigate(`/agendamentos/editar/${item.id}`)}
                      style={{ padding: '8px 4px', fontSize: '0.8rem' }}
                    >
                      <Edit size={14} style={{ marginRight: '4px' }} /> Editar
                    </button>
                    <button 
                      className="btn btn-danger" 
                      onClick={() => handleExcluir(item.id)}
                      style={{ padding: '8px 4px', fontSize: '0.8rem' }}
                    >
                      <Trash2 size={14} style={{ marginRight: '4px' }} /> Excluir
                    </button>
                  </div>
                </div>
              ))}
            </div>
            )}
          </>
        )}
      </GlassCard>

      {/* Modal de Confirmação de Exclusão */}
      {deleteConfirm.isOpen && (() => {
        const selectedApp = agendamentos.find(a => a.id === deleteConfirm.id);
        return (
          <div className="modal-overlay" onClick={() => setDeleteConfirm({ isOpen: false, id: null })}>
            <div className="modal-content glass-panel animate-fade-in" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px', padding: '30px', textAlign: 'center' }}>
              <div style={{ color: 'var(--color-danger)', marginBottom: '16px' }}>
                <Trash2 size={48} style={{ margin: '0 auto' }} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '12px', color: 'var(--text-main)' }}>Excluir Agendamento?</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '24px', lineHeight: '1.5' }}>
                Tem certeza que deseja excluir o agendamento de <strong>{selectedApp?.cliente?.nome}</strong> ({selectedApp?.servico} - Placa {selectedApp?.cliente?.placa}) permanentemente?
              </p>
              <div className="modal-actions-group">
                <button className="btn btn-secondary" onClick={() => setDeleteConfirm({ isOpen: false, id: null })} style={{ flex: 1 }}>
                  Cancelar
                </button>
                <button className="btn btn-danger" onClick={confirmDelete} style={{ flex: 1 }}>
                  Sim, Excluir
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

export default Agendamentos;
