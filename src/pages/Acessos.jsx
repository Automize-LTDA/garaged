import React, { useState, useEffect } from 'react';
import { Shield, UserPlus, Trash2, User, Lock, Key, X, Check } from 'lucide-react';
import { db } from '../services/db';
import GlassCard from '../components/GlassCard';

const Acessos = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Form states
  const [formData, setFormData] = useState({
    nome: '',
    username: '',
    senha: '',
    role: 'Colaborador'
  });

  const [showAddForm, setShowAddForm] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  useEffect(() => {
    loadUsuarios();
    const savedUser = localStorage.getItem('garaged_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  const loadUsuarios = async () => {
    setIsLoading(true);
    const data = await db.getUsuarios();
    setUsuarios(data || []);
    setIsLoading(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.nome.trim()) {
      setError('O nome completo é obrigatório.');
      return;
    }
    if (!formData.username.trim()) {
      setError('O nome de usuário/login é obrigatório.');
      return;
    }
    if (!formData.senha.trim()) {
      setError('A senha é obrigatória.');
      return;
    }

    // Valida se o usuário já existe
    const usernameLower = formData.username.trim().toLowerCase();
    const exists = usuarios.some(u => u.username.toLowerCase() === usernameLower);
    if (exists) {
      setError('Este nome de usuário já está cadastrado.');
      return;
    }

    try {
      const cleanUser = {
        nome: formData.nome.trim(),
        username: usernameLower,
        senha: formData.senha.trim(),
        role: formData.role
      };

      await db.saveUsuario(cleanUser);
      setSuccess('Novo acesso criado com sucesso!');
      setFormData({
        nome: '',
        username: '',
        senha: '',
        role: 'Colaborador'
      });
      setShowAddForm(false);
      loadUsuarios();
    } catch (err) {
      console.error(err);
      setError('Erro ao salvar o novo acesso.');
    }
  };

  const handleDelete = async (id) => {
    const userToDelete = usuarios.find(u => u.id === id);
    if (!userToDelete) return;

    if (currentUser && currentUser.id === id) {
      alert('Você não pode excluir o seu próprio usuário de acesso ativo.');
      return;
    }
    
    if (userToDelete.username.toLowerCase() === 'kaua' || userToDelete.username.toLowerCase() === 'bruno') {
      alert('Este usuário é um desenvolvedor e não pode ser excluído.');
      return;
    }

    try {
      await db.deleteUsuario(id);
      setDeleteConfirmId(null);
      loadUsuarios();
    } catch (err) {
      console.error(err);
      alert('Erro ao excluir o acesso.');
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-title-group">
          <h1 className="page-title">Gerenciar Acessos</h1>
          <p className="page-desc">Adicione novos colaboradores e gerencie o nível de privilégio de acesso administrativo.</p>
        </div>

        <button 
          className="btn btn-primary" 
          onClick={() => {
            setShowAddForm(true);
            setError('');
            setSuccess('');
          }}
        >
          <UserPlus size={18} />
          <span>Criar Novo Acesso</span>
        </button>
      </div>

      {success && (
        <div style={{ 
          background: 'rgba(16, 185, 129, 0.1)', 
          border: '1px solid rgba(16, 185, 129, 0.2)', 
          color: 'var(--color-success)', 
          padding: '12px', 
          borderRadius: '8px', 
          fontSize: '0.9rem', 
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <Check size={16} />
          {success}
        </div>
      )}

      {/* Grid de Usuários Cadastrados */}
      <div className="card-grid" style={{ marginTop: '0' }}>
        {isLoading ? (
          <div style={{ gridColumn: '1/-1', padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            Carregando usuários...
          </div>
        ) : usuarios.length === 0 ? (
          <div style={{ gridColumn: '1/-1', padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            Nenhum usuário cadastrado.
          </div>
        ) : (
          usuarios.map((u) => (
            <div key={u.id} className="premium-card" style={{ gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Shield size={20} style={{ color: u.role === 'Administrador' ? 'var(--color-primary)' : 'var(--text-muted)' }} />
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: u.role === 'Administrador' ? 'var(--color-primary)' : 'var(--text-muted)' }}>
                    {u.role}
                  </span>
                </div>
                {currentUser && currentUser.id !== u.id && u.username.toLowerCase() !== 'kaua' && u.username.toLowerCase() !== 'bruno' && (
                  <button 
                    className="btn btn-danger btn-icon" 
                    onClick={() => setDeleteConfirmId(u.id)}
                    title="Excluir Acesso"
                    style={{ width: '32px', height: '32px' }}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              <div style={{ marginTop: '4px' }}>
                <h3 style={{ fontSize: '1.15rem', color: 'var(--text-main)' }}>{u.nome}</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  <User size={14} />
                  <span>Login: <strong>{u.username}</strong></span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal / Overlay para Criar Novo Acesso */}
      {showAddForm && (
        <div className="modal-overlay" onClick={() => setShowAddForm(false)}>
          <div className="modal-content glass-panel animate-fade-in" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '450px' }}>
            <div className="modal-header">
              <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <UserPlus size={22} style={{ color: 'var(--color-primary)' }} />
                Novo Acesso
              </h2>
              <button className="modal-close" onClick={() => setShowAddForm(false)}>
                <X size={20} />
              </button>
            </div>

            {error && (
              <div style={{ 
                background: 'rgba(239, 68, 68, 0.1)', 
                border: '1px solid rgba(239, 68, 68, 0.2)', 
                color: 'var(--color-danger)', 
                padding: '12px', 
                borderRadius: '8px', 
                fontSize: '0.85rem', 
                marginBottom: '16px'
              }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="nome">Nome Completo</label>
                <div style={{ position: 'relative' }}>
                  <User size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    id="nome"
                    name="nome"
                    type="text"
                    className="input-premium"
                    placeholder="Nome completo do colaborador"
                    value={formData.nome}
                    onChange={handleChange}
                    style={{ width: '100%', paddingLeft: '44px' }}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="username">Usuário (Login)</label>
                <div style={{ position: 'relative' }}>
                  <User size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    id="username"
                    name="username"
                    type="text"
                    className="input-premium"
                    placeholder="Ex: joao.estetica"
                    value={formData.username}
                    onChange={handleChange}
                    style={{ width: '100%', paddingLeft: '44px' }}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="senha">Senha</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    id="senha"
                    name="senha"
                    type="password"
                    className="input-premium"
                    placeholder="Defina a senha de acesso"
                    value={formData.senha}
                    onChange={handleChange}
                    style={{ width: '100%', paddingLeft: '44px' }}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="role">Nível de Privilégio</label>
                <select
                  id="role"
                  name="role"
                  className="input-premium"
                  value={formData.role}
                  onChange={handleChange}
                  style={{ width: '100%', height: '48px', appearance: 'none', background: 'rgba(15,15,15,0.8) url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'24\' height=\'24\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23F4B400\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpolyline points=\'6 9 12 15 18 9\'%3E%3C/polyline%3E%3C/svg%3E") no-repeat right 16px center' }}
                >
                  <option value="Colaborador">Colaborador (Visualização e edição básica)</option>
                  <option value="Administrador">Administrador (Controle total do sistema)</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" style={{ minWidth: '140px' }}>
                  Criar Acesso
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Confirmação de Exclusão */}
      {deleteConfirmId && (() => {
        const u = usuarios.find(u => u.id === deleteConfirmId);
        return (
          <div className="modal-overlay" onClick={() => setDeleteConfirmId(null)}>
            <div className="modal-content glass-panel animate-fade-in" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px', padding: '30px', textAlign: 'center' }}>
              <div style={{ color: 'var(--color-danger)', marginBottom: '16px' }}>
                <Trash2 size={48} style={{ margin: '0 auto' }} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '12px', color: 'var(--text-main)' }}>Excluir Acesso?</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '24px', lineHeight: '1.5' }}>
                Tem certeza que deseja excluir o acesso do colaborador <strong>"{u?.nome}"</strong> (Login: {u?.username})? Ele não conseguirá mais entrar no sistema.
              </p>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                <button className="btn btn-secondary" onClick={() => setDeleteConfirmId(null)} style={{ flex: 1 }}>
                  Cancelar
                </button>
                <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirmId)} style={{ flex: 1 }}>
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

export default Acessos;
