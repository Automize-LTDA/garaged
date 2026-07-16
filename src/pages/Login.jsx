import React, { useState } from 'react';
import { Car, Lock, User as UserIcon } from 'lucide-react';
import carLines from '../assets/sports-car-lines.svg';
import { db } from '../services/db';

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!username.trim()) {
      setError('Por favor, informe o usuário.');
      return;
    }
    if (!password.trim()) {
      setError('Por favor, informe a senha.');
      return;
    }

    setIsLoading(true);
    try {
      const user = await db.login(username, password);
      if (user) {
        localStorage.setItem('garaged_user', JSON.stringify(user));
        onLogin(user);
      } else {
        setError('Usuário ou senha incorretos.');
      }
    } catch (err) {
      console.error(err);
      setError('Erro de comunicação com o banco de dados.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page animate-fade-in">
      <img src={carLines} className="car-bg-lines" alt="Esboço Esportivo" />
      
      <div className="login-card glass-panel">
        <div className="login-logo">
          <img 
            src="/logo.png" 
            alt="GARAGED Estética Automotiva" 
            className="login-logo-img"
          />
        </div>

        <div className="login-title-group">
          <h2>Painel de Agendamentos</h2>
          <p>Entre com suas credenciais de acesso</p>
        </div>

        {error && (
          <div className="login-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="username">Usuário</label>
            <div style={{ position: 'relative' }}>
              <UserIcon size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                id="username"
                type="text"
                className="input-premium"
                placeholder="Ex: administrador"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={{ width: '100%', paddingLeft: '44px' }}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="password">Senha</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                id="password"
                type="password"
                className="input-premium"
                placeholder="Digite sua senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ width: '100%', paddingLeft: '44px' }}
                disabled={isLoading}
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary login-btn"
            disabled={isLoading}
            style={{ position: 'relative', overflow: 'hidden' }}
          >
            {isLoading ? 'Autenticando...' : 'Entrar'}
          </button>
        </form>
        
        <div className="login-footer">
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
    </div>
  );
};

export default Login;
