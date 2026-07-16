import React, { useState, useEffect, Suspense } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import './App.css';

const Login = React.lazy(() => import('./pages/Login'));
const Clientes = React.lazy(() => import('./pages/Clientes'));
const CadastroCliente = React.lazy(() => import('./pages/CadastroCliente'));
const Agendamentos = React.lazy(() => import('./pages/Agendamentos'));
const NovoAgendamento = React.lazy(() => import('./pages/NovoAgendamento'));
const AgendamentosAberto = React.lazy(() => import('./pages/AgendamentosAberto'));
const Acessos = React.lazy(() => import('./pages/Acessos'));
const Perfil = React.lazy(() => import('./pages/Perfil'));

function App() {
  const [user, setUser] = useState(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  useEffect(() => {
    // Carrega sessão se existir no localStorage
    const savedUser = localStorage.getItem('garaged_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  useEffect(() => {
    if (!user) {
      document.body.classList.add('login-active');
      document.documentElement.classList.add('login-active');
    } else {
      document.body.classList.remove('login-active');
      document.documentElement.classList.remove('login-active');
    }
    return () => {
      document.body.classList.remove('login-active');
      document.documentElement.classList.remove('login-active');
    };
  }, [user]);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('garaged_user');
    setUser(null);
  };

  const toggleSidebar = () => {
    setIsMobileSidebarOpen(!isMobileSidebarOpen);
  };

  const handleSidebarLinkClick = () => {
    // Fecha a gaveta mobile ao clicar em algum link
    setIsMobileSidebarOpen(false);
  };

  return (
    <Router>
      <div className={`layout-wrapper ${!user ? 'login-layout' : ''}`}>
        <Navbar 
          onToggleSidebar={toggleSidebar} 
          isMobileOpen={isMobileSidebarOpen}
          user={user} 
          onLogout={handleLogout} 
        />
        
        <Sidebar 
          isMobileOpen={isMobileSidebarOpen} 
          user={user}
          onLinkClick={handleSidebarLinkClick}
          onLogout={handleLogout}
        />

        {isMobileSidebarOpen && (
          <div 
            className="sidebar-overlay" 
            onClick={() => setIsMobileSidebarOpen(false)}
          />
        )}

        <main 
          className={`main-content ${!user ? 'full-width' : ''}`}
          style={!user ? { marginLeft: 0, width: '100%', padding: 0 } : {}}
        >
          <Suspense fallback={
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', minHeight: '300px', color: 'var(--color-primary)' }}>
              Carregando...
            </div>
          }>
            <Routes>
              {/* Rota pública de Login */}
              <Route 
                path="/login" 
                element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/agendamentos-aberto" />} 
              />

              {/* Rotas protegidas do sistema */}
              <Route 
                path="/clientes" 
                element={user ? <Clientes /> : <Navigate to="/login" />} 
              />
              <Route 
                path="/clientes/novo" 
                element={user ? <CadastroCliente /> : <Navigate to="/login" />} 
              />
              <Route 
                path="/clientes/editar/:id" 
                element={user ? <CadastroCliente /> : <Navigate to="/login" />} 
              />
              
              <Route 
                path="/agendamentos" 
                element={user ? <Agendamentos /> : <Navigate to="/login" />} 
              />
              <Route 
                path="/agendamentos/novo" 
                element={user ? <NovoAgendamento /> : <Navigate to="/login" />} 
              />
              <Route 
                path="/agendamentos/editar/:id" 
                element={user ? <NovoAgendamento /> : <Navigate to="/login" />} 
              />
              
              <Route 
                path="/agendamentos-aberto" 
                element={user ? <AgendamentosAberto /> : <Navigate to="/login" />} 
              />
              
              
              <Route 
                path="/acessos" 
                element={user && user.role === 'Administrador' ? <Acessos /> : <Navigate to="/login" />} 
              />

              <Route 
                path="/perfil" 
                element={user ? <Perfil user={user} /> : <Navigate to="/login" />} 
              />

              {/* Redirecionamento padrão */}
              <Route 
                path="*" 
                element={<Navigate to={user ? "/agendamentos-aberto" : "/login"} />} 
              />
            </Routes>
          </Suspense>
        </main>
      </div>
    </Router>
  );
}

export default App;
