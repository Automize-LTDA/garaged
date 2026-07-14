import React from 'react';
import { User, Shield, Calendar, Key, BadgeCheck } from 'lucide-react';
import GlassCard from '../components/GlassCard';

const Perfil = ({ user }) => {
  // Se não vier prop, tenta carregar do localStorage
  const activeUser = user || JSON.parse(localStorage.getItem('garaged_user') || '{}');

  const formatMemberDate = (dateStr) => {
    if (!dateStr) return 'Recente';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch {
      return 'Recente';
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div className="page-header" style={{ marginBottom: '24px' }}>
        <div className="page-title-group">
          <h1 className="page-title">Meu Perfil</h1>
          <p className="page-desc">Visualize os detalhes do seu cadastro e permissões de acesso ao sistema.</p>
        </div>
      </div>

      <GlassCard style={{ padding: '40px 30px', textAlign: 'center', position: 'relative' }}>
        {/* Badge do Cargo no canto superior direito */}
        <div style={{
          position: 'absolute',
          top: '20px',
          right: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          background: activeUser.role === 'Administrador' ? 'rgba(244, 180, 0, 0.1)' : 'rgba(255, 255, 255, 0.05)',
          border: `1px solid ${activeUser.role === 'Administrador' ? 'rgba(244, 180, 0, 0.2)' : 'rgba(255, 255, 255, 0.08)'}`,
          padding: '6px 12px',
          borderRadius: '20px',
          fontSize: '0.75rem',
          fontWeight: 600,
          color: activeUser.role === 'Administrador' ? 'var(--color-primary)' : 'var(--text-muted)',
          textTransform: 'uppercase'
        }}>
          <Shield size={12} />
          {activeUser.role || 'Colaborador'}
        </div>

        {/* Avatar Central */}
        <div style={{
          width: '90px',
          height: '90px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--color-primary) 0%, #D49D00 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 20px auto',
          boxShadow: '0 0 20px rgba(244, 180, 0, 0.3)',
          color: 'var(--text-dark)',
          fontSize: '2rem',
          fontWeight: 700
        }}>
          {activeUser.nome ? activeUser.nome.substring(0, 2).toUpperCase() : 'US'}
        </div>

        <h2 style={{ fontSize: '1.6rem', color: 'var(--text-main)', marginBottom: '8px' }}>{activeUser.nome || 'Colaborador'}</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '30px' }}>Nível de Privilégio: <strong>{activeUser.role || 'Colaborador'}</strong></p>

        {/* Linha divisória */}
        <div style={{ height: '1px', background: 'rgba(255, 255, 255, 0.08)', margin: '0 0 30px 0' }}></div>

        {/* Detalhes do Usuário */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', textAlign: 'left' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '8px',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.05)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-primary)'
            }}>
              <User size={20} />
            </div>
            <div>
              <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Usuário de Acesso</span>
              <strong style={{ color: 'var(--text-main)', fontSize: '1rem' }}>{activeUser.username || '-'}</strong>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '8px',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.05)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-primary)'
            }}>
              <Calendar size={20} />
            </div>
            <div>
              <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Data de Cadastro</span>
              <strong style={{ color: 'var(--text-main)', fontSize: '1rem' }}>{formatMemberDate(activeUser.created_at)}</strong>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '8px',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.05)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-primary)'
            }}>
              <Key size={20} />
            </div>
            <div>
              <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Tipo de Acesso</span>
              <strong style={{ color: 'var(--text-main)', fontSize: '1rem' }}>{activeUser.role || 'Colaborador'}</strong>
            </div>
          </div>
        </div>

        {/* Card Informativo de Permissões (Apenas para Administrador) */}
        {activeUser.role === 'Administrador' && (
          <div style={{
            marginTop: '35px',
            background: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid rgba(255, 255, 255, 0.05)',
            borderRadius: '12px',
            padding: '20px',
            textAlign: 'left'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--color-primary)' }}>
              <BadgeCheck size={18} />
              <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600 }}>Suas Permissões Ativas</h4>
            </div>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
              Você possui privilégios de Administrador Master. Está autorizado a gerenciar dados de clientes, cadastrar e finalizar agendamentos, e criar ou excluir credenciais de acesso de colaboradores no painel "Gerenciar Acessos".
            </p>
          </div>
        )}
      </GlassCard>
    </div>
  );
};

export default Perfil;
