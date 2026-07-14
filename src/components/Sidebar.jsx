import React from 'react';
import { NavLink } from 'react-router-dom';
import { Users, UserPlus, Calendar, CalendarPlus, ClipboardList, Shield, User, LogOut } from 'lucide-react';

const Sidebar = ({ isMobileOpen, user, onLinkClick, onLogout }) => {
  // Se não estiver logado, não exibe o menu lateral
  if (!user) return null;

  return (
    <aside className={`sidebar-panel ${isMobileOpen ? 'mobile-open' : ''}`}>
      <div className="sidebar-header" style={{ padding: '24px 15px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <img 
          src="/logo.png" 
          alt="GARAGED" 
          style={{ height: '48px', maxWidth: '100%', objectFit: 'contain' }} 
        />
      </div>
      <ul className="sidebar-menu" style={{ marginTop: '20px' }}>
        <li className="sidebar-item">
          <NavLink 
            to="/agendamentos-aberto" 
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={onLinkClick}
          >
            <ClipboardList className="sidebar-icon" />
            <span className="sidebar-link-text">Painel de Agendamento</span>
          </NavLink>
        </li>

        <li className="sidebar-item">
          <NavLink 
            to="/clientes" 
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={onLinkClick}
            end
          >
            <Users className="sidebar-icon" />
            <span className="sidebar-link-text">Clientes</span>
          </NavLink>
        </li>

        <li className="sidebar-item">
          <NavLink 
            to="/clientes/novo" 
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={onLinkClick}
          >
            <UserPlus className="sidebar-icon" />
            <span className="sidebar-link-text">Novo Cliente</span>
          </NavLink>
        </li>

        <li className="sidebar-item">
          <NavLink 
            to="/agendamentos" 
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={onLinkClick}
            end
          >
            <Calendar className="sidebar-icon" />
            <span className="sidebar-link-text">Agendamentos</span>
          </NavLink>
        </li>

        <li className="sidebar-item">
          <NavLink 
            to="/agendamentos/novo" 
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={onLinkClick}
          >
            <CalendarPlus className="sidebar-icon" />
            <span className="sidebar-link-text">Novo Agendamento</span>
          </NavLink>
        </li>

        <li className="sidebar-item">
          <NavLink 
            to="/perfil" 
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={onLinkClick}
          >
            <User className="sidebar-icon" />
            <span className="sidebar-link-text">Perfil</span>
          </NavLink>
        </li>

        {user.role === 'Administrador' && (
          <li className="sidebar-item">
            <NavLink 
              to="/acessos" 
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={onLinkClick}
            >
              <Shield className="sidebar-icon" />
              <span className="sidebar-link-text">Gerenciar Acessos</span>
            </NavLink>
          </li>
        )}
      </ul>

      <div className="sidebar-footer" style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '15px', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
        <button 
          className="sidebar-logout-button" 
          onClick={onLogout} 
          title="Sair do sistema"
          style={{ 
            width: '100%', 
            justifyContent: 'flex-start', 
            background: 'rgba(255, 255, 255, 0.03)', 
            border: '1px solid rgba(255, 255, 255, 0.05)',
            padding: '10px 12px',
            borderRadius: '8px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            transition: 'all 0.2s ease'
          }}
        >
          <LogOut size={18} style={{ color: 'var(--color-primary)' }} />
          <span style={{ fontSize: '0.9rem', color: 'var(--text-main)', textAlign: 'left', flex: 1, fontWeight: 500 }}>Sair</span>
        </button>
        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span>GARAGED v1.0.0</span>
          <a 
            href="https://automizesistemas.vercel.app/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="automize-link"
          >
            Desenvolvido por Automize
          </a>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
