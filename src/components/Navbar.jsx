import React from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const Navbar = ({ onToggleSidebar, isMobileOpen, user, onLogout }) => {
  // Se não estiver logado, não exibe navbar
  if (!user) return null;

  return (
    <nav className="navbar-fixed">
      {/* Lado Esquerdo: Botão Hambúrguer (Oculto no Desktop, visível no Mobile) */}
      <div className="navbar-left">
        <button 
          className="navbar-menu-toggle" 
          onClick={onToggleSidebar}
          aria-label={isMobileOpen ? "Fechar Menu" : "Abrir Menu"}
        >
          {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Centro: Logo da GARAGED centralizada */}
      <div className="navbar-center">
        <Link to="/agendamentos-aberto" className="navbar-logo" style={{ display: 'flex', alignItems: 'center' }}>
          <img 
            src="/logo.png" 
            alt="GARAGED" 
            style={{ height: '42px', maxWidth: '100%', objectFit: 'contain' }} 
          />
        </Link>
      </div>

      {/* Lado Direito: Vazio para manter equilíbrio visual com flexbox de 3 colunas */}
      <div className="navbar-right"></div>
    </nav>
  );
};

export default Navbar;
