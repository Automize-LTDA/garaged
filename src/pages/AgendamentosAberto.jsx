import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Calendar, Clock, Phone, FileText, Check, X as CancelIcon, Edit, Car, CalendarPlus, Tag, Wrench } from 'lucide-react';
import { db } from '../services/db';

const AgendamentosAberto = () => {
  const navigate = useNavigate();
  const [agendamentos, setAgendamentos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadOpenAgendamentos();
  }, []);

  const loadOpenAgendamentos = async () => {
    setIsLoading(true);
    const data = await db.getAgendamentos();
    // Exibe apenas agendamentos com status 'Agendado' (em aberto)
    const openAppointments = (data || []).filter(a => a.status === 'Agendado');
    setAgendamentos(openAppointments);
    setIsLoading(false);
  };

  const handleStatusChange = async (id, newStatus) => {
    const appToUpdate = agendamentos.find(a => a.id === id);
    if (appToUpdate) {
      // Cria uma cópia limpa e altera o status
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
      
      // Filtra localmente com animação/efeito imediato na UI
      setAgendamentos(prev => prev.filter(a => a.id !== id));
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">Agendamentos em Aberto</h1>
          <p className="page-desc">Monitore todos os serviços atualmente agendados e realize ações rápidas de finalização ou cancelamento.</p>
        </div>
        
        <Link to="/agendamentos/novo" className="btn btn-primary">
          <CalendarPlus size={18} />
          <span>Novo Agendamento</span>
        </Link>
      </div>

      {isLoading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
          Carregando painel de agendamentos em aberto...
        </div>
      ) : agendamentos.length === 0 ? (
        <div style={{ 
          padding: '80px 40px', 
          background: 'var(--bg-secondary)', 
          border: '1px dashed var(--border-color)', 
          borderRadius: 'var(--radius-lg)', 
          textAlign: 'center', 
          color: 'var(--text-muted)' 
        }}>
          <p style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Não há nenhum agendamento pendente no momento.</p>
          <Link to="/agendamentos/novo" className="btn btn-primary">
            Agendar Primeiro Serviço
          </Link>
        </div>
      ) : (
        <div className="card-grid">
          {agendamentos.map((item) => (
            <div key={item.id} className="premium-card">
              
              {/* Cabeçalho do Card */}
              <div className="card-header-info">
                <div>
                  <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {item.cliente.nome}
                    {item.cliente.codigo && (
                      <span style={{ fontSize: '0.7rem', background: 'var(--color-primary-dark, rgba(244,180,0,0.2))', color: 'var(--color-primary)', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>
                        {item.cliente.codigo}
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                    <span className="badge badge-agendado" style={{ fontSize: '0.65rem' }}>
                      {item.status}
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--color-primary)', fontWeight: 600 }}>
                      {Number(item.valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </span>
                  </div>
                </div>
              </div>

              {/* Corpo do Card */}
              <div className="card-details">
                <div className="detail-item">
                  <Car size={16} className="detail-icon" />
                  <span>
                    <strong>Veículo:</strong> {item.cliente.marca} {item.cliente.modelo}
                  </span>
                </div>

                <div className="detail-item">
                  <Tag size={16} className="detail-icon" />
                  <span>
                    <strong>Placa:</strong> <span style={{ textTransform: 'uppercase', fontFamily: 'monospace', fontSize: '0.9rem' }}>{item.cliente.placa}</span>
                  </span>
                </div>

                <div className="detail-item">
                  <Wrench size={16} className="detail-icon" />
                  <span>
                    <strong>Serviço:</strong> <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{item.servico}</span>
                  </span>
                </div>

                <div className="detail-item">
                  <Calendar size={16} className="detail-icon" />
                  <span>
                    <strong>Data:</strong> {new Date(item.data + 'T00:00:00').toLocaleDateString('pt-BR')}
                  </span>
                </div>

                <div className="detail-item">
                  <Clock size={16} className="detail-icon" />
                  <span>
                    <strong>Hora:</strong> {item.hora}
                  </span>
                </div>

                <div className="detail-item">
                  <Phone size={16} className="detail-icon" />
                  <span>
                    <strong>Telefone:</strong> {item.cliente.telefone}
                  </span>
                </div>

                {item.observacoes && (
                  <div className="detail-item" style={{ alignItems: 'flex-start', marginTop: '6px' }}>
                    <FileText size={16} className="detail-icon" style={{ marginTop: '2px' }} />
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic', background: 'rgba(0,0,0,0.15)', padding: '8px', borderRadius: '4px', width: '100%' }}>
                      "{item.observacoes}"
                    </div>
                  </div>
                )}
              </div>

              {/* Ações Rápidas */}
              <div className="card-actions">
                <button 
                  className="btn btn-secondary" 
                  onClick={() => navigate(`/agendamentos/editar/${item.id}`)}
                  title="Editar Agendamento"
                >
                  <Edit size={14} />
                  <span>Editar</span>
                </button>

                <button 
                  className="btn btn-success" 
                  onClick={() => handleStatusChange(item.id, 'Finalizado')}
                  title="Finalizar Serviço"
                >
                  <Check size={14} />
                  <span>Finalizar</span>
                </button>

                <button 
                  className="btn btn-danger" 
                  onClick={() => handleStatusChange(item.id, 'Cancelado')}
                  title="Cancelar Serviço"
                >
                  <CancelIcon size={14} />
                  <span>Cancelar</span>
                </button>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AgendamentosAberto;
