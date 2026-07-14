import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { User, Phone, Mail, FileText, MapPin, Car, Calendar, Palette, Tag, AlignLeft, ArrowLeft, Save } from 'lucide-react';
import { db } from '../services/db';
import GlassCard from '../components/GlassCard';

const CadastroCliente = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [formData, setFormData] = useState({
    nome: '',
    telefone: '',
    whatsapp: '',
    cpf: '',
    email: '',
    endereco: '',
    marca: '',
    modelo: '',
    ano: '',
    cor: '',
    placa: '',
    observacoes: ''
  });

  const [sameAsPhone, setSameAsPhone] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isEditMode) {
      loadClienteDetails();
    }
  }, [id]);

  const loadClienteDetails = async () => {
    setIsLoading(true);
    const data = await db.getClienteById(id);
    if (data) {
      setFormData(data);
      if (data.telefone && data.telefone === data.whatsapp) {
        setSameAsPhone(true);
      }
    } else {
      setError('Cliente não encontrado.');
    }
    setIsLoading(false);
  };

  const maskPhone = (value) => {
    const cleaned = value.replace(/\D/g, '').slice(0, 11);
    if (cleaned.length <= 2) return cleaned;
    if (cleaned.length <= 6) return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2)}`;
    if (cleaned.length <= 10) return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 6)}-${cleaned.slice(6)}`;
    return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`;
  };

  const maskCPF = (value) => {
    const cleaned = value.replace(/\D/g, '').slice(0, 11);
    if (cleaned.length <= 3) return cleaned;
    if (cleaned.length <= 6) return `${cleaned.slice(0, 3)}.${cleaned.slice(3)}`;
    if (cleaned.length <= 9) return `${cleaned.slice(0, 3)}.${cleaned.slice(3, 6)}.${cleaned.slice(6)}`;
    return `${cleaned.slice(0, 3)}.${cleaned.slice(3, 6)}.${cleaned.slice(6, 9)}-${cleaned.slice(9)}`;
  };

  const maskPlaca = (value) => {
    let cleaned = value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (cleaned.length === 7 && /^[A-Z]{3}[0-9]{4}$/.test(cleaned)) {
      return `${cleaned.slice(0, 3)}-${cleaned.slice(3)}`;
    }
    if (value.includes('-')) {
      const raw = value.replace(/-/g, '');
      if (raw.length === 7 && /^[A-Z]{3}[0-9]{4}$/.test(raw)) {
        return `${raw.slice(0, 3)}-${raw.slice(3)}`;
      }
    }
    return cleaned.slice(0, 7);
  };

  const handlePhoneChange = (e) => {
    const masked = maskPhone(e.target.value);
    setFormData(prev => {
      const updated = { ...prev, telefone: masked };
      if (sameAsPhone) {
        updated.whatsapp = masked;
      }
      return updated;
    });
  };

  const handleSameAsPhoneToggle = (e) => {
    const checked = e.target.checked;
    setSameAsPhone(checked);
    if (checked) {
      setFormData(prev => ({
        ...prev,
        whatsapp: prev.telefone
      }));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let maskedValue = value;
    
    if (name === 'whatsapp') {
      maskedValue = maskPhone(value);
    } else if (name === 'cpf') {
      maskedValue = maskCPF(value);
    } else if (name === 'placa') {
      maskedValue = maskPlaca(value);
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: maskedValue
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validations
    if (!formData.nome.trim()) {
      setError('O nome completo é obrigatório.');
      return;
    }
    if (!formData.telefone.trim()) {
      setError('O telefone é obrigatório.');
      return;
    }
    if (!formData.endereco.trim()) {
      setError('O endereço é obrigatório.');
      return;
    }
    if (!formData.marca.trim() || !formData.modelo.trim()) {
      setError('A marca e modelo do veículo são obrigatórios.');
      return;
    }
    if (!formData.placa.trim()) {
      setError('A placa do veículo é obrigatória.');
      return;
    }

    setIsLoading(true);
    try {
      await db.saveCliente(formData);
      navigate('/clientes');
    } catch (err) {
      console.error(err);
      setError('Ocorreu um erro ao salvar o cliente. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-title-group">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Link to="/clientes" style={{ color: 'var(--text-muted)' }} title="Voltar para Clientes">
              <ArrowLeft size={24} />
            </Link>
            <h1 className="page-title">{isEditMode ? 'Editar Cliente' : 'Novo Cliente'}</h1>
          </div>
          <p className="page-desc">
            {isEditMode 
              ? 'Edite as informações pessoais e as características do veículo cadastrado.' 
              : 'Registre um novo proprietário e seu veículo correspondente.'}
          </p>
        </div>
      </div>

      {error && (
        <div style={{ 
          background: 'rgba(239, 68, 68, 0.1)', 
          border: '1px solid rgba(239, 68, 68, 0.2)', 
          color: 'var(--color-danger)', 
          padding: '12px', 
          borderRadius: '8px', 
          fontSize: '0.9rem', 
          marginBottom: '24px'
        }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Sessão 1: Informações Pessoais */}
          <GlassCard>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', color: 'var(--color-primary)' }}>
              1. Informações Pessoais
            </h3>
            
            {isEditMode && formData.codigo && (
              <div className="form-group" style={{ marginBottom: '16px' }}>
                <label>Código do Cliente (Automático)</label>
                <div style={{
                  padding: '12px 16px',
                  background: 'rgba(255,255,255,0.05)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: 'var(--color-primary)',
                  fontWeight: 600,
                  fontSize: '1.1rem',
                  fontFamily: 'monospace'
                }}>
                  {formData.codigo}
                </div>
              </div>
            )}
            
            <div className="form-group">
              <label htmlFor="nome">Nome Completo</label>
              <div style={{ position: 'relative' }}>
                <User size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  id="nome"
                  name="nome"
                  type="text"
                  className="input-premium"
                  placeholder="Nome completo do cliente"
                  value={formData.nome}
                  onChange={handleChange}
                  style={{ width: '100%', paddingLeft: '44px' }}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="telefone">Telefone</label>
                <div style={{ position: 'relative' }}>
                  <Phone size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    id="telefone"
                    name="telefone"
                    type="text"
                    className="input-premium"
                    placeholder="(00) 00000-0000"
                    value={formData.telefone}
                    onChange={handlePhoneChange}
                    style={{ width: '100%', paddingLeft: '44px' }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="whatsapp" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  WhatsApp
                  <span style={{ fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '4px', textTransform: 'none' }}>
                    <input 
                      type="checkbox" 
                      id="same-phone"
                      checked={sameAsPhone}
                      onChange={handleSameAsPhoneToggle}
                      style={{ cursor: 'pointer', accentColor: 'var(--color-primary)' }}
                    />
                    <label htmlFor="same-phone" style={{ cursor: 'pointer', margin: 0, textTransform: 'none' }}>Igual ao Telefone</label>
                  </span>
                </label>
                <div style={{ position: 'relative' }}>
                  <Phone size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    id="whatsapp"
                    name="whatsapp"
                    type="text"
                    className="input-premium"
                    placeholder="(00) 00000-0000"
                    value={formData.whatsapp}
                    onChange={handleChange}
                    style={{ width: '100%', paddingLeft: '44px' }}
                    disabled={sameAsPhone}
                  />
                </div>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="cpf">CPF <span style={{ color: 'var(--text-muted)' }}>(Opcional)</span></label>
                <div style={{ position: 'relative' }}>
                  <FileText size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    id="cpf"
                    name="cpf"
                    type="text"
                    className="input-premium"
                    placeholder="000.000.000-00"
                    value={formData.cpf}
                    onChange={handleChange}
                    style={{ width: '100%', paddingLeft: '44px' }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="email">E-mail <span style={{ color: 'var(--text-muted)' }}>(Opcional)</span></label>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    className="input-premium"
                    placeholder="cliente@provedor.com"
                    value={formData.email}
                    onChange={handleChange}
                    style={{ width: '100%', paddingLeft: '44px' }}
                  />
                </div>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="endereco">Endereço Residencial</label>
              <div style={{ position: 'relative' }}>
                <MapPin size={18} style={{ position: 'absolute', left: '14px', top: '24px', color: 'var(--text-muted)' }} />
                <textarea
                  id="endereco"
                  name="endereco"
                  className="input-premium"
                  placeholder="Rua, número, bairro, cidade - UF"
                  value={formData.endereco}
                  onChange={handleChange}
                  rows={2}
                  style={{ width: '100%', paddingLeft: '44px', resize: 'vertical', minHeight: '80px' }}
                />
              </div>
            </div>
          </GlassCard>

          {/* Sessão 2: Informações do Veículo */}
          <GlassCard>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', color: 'var(--color-primary)' }}>
              2. Informações do Veículo
            </h3>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="marca">Marca do Veículo</label>
                <div style={{ position: 'relative' }}>
                  <Car size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    id="marca"
                    name="marca"
                    type="text"
                    className="input-premium"
                    placeholder="Ex: Porsche, BMW"
                    value={formData.marca}
                    onChange={handleChange}
                    style={{ width: '100%', paddingLeft: '44px' }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="modelo">Modelo do Veículo</label>
                <div style={{ position: 'relative' }}>
                  <Car size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    id="modelo"
                    name="modelo"
                    type="text"
                    className="input-premium"
                    placeholder="Ex: 911 Carrera S"
                    value={formData.modelo}
                    onChange={handleChange}
                    style={{ width: '100%', paddingLeft: '44px' }}
                  />
                </div>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="ano">Ano de Fabricação</label>
                <div style={{ position: 'relative' }}>
                  <Calendar size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    id="ano"
                    name="ano"
                    type="text"
                    className="input-premium"
                    placeholder="Ex: 2023"
                    value={formData.ano}
                    onChange={handleChange}
                    style={{ width: '100%', paddingLeft: '44px' }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="cor">Cor do Veículo</label>
                <div style={{ position: 'relative' }}>
                  <Palette size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    id="cor"
                    name="cor"
                    type="text"
                    className="input-premium"
                    placeholder="Ex: Preto Mitos"
                    value={formData.cor}
                    onChange={handleChange}
                    style={{ width: '100%', paddingLeft: '44px' }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="placa">Placa do Veículo</label>
                <div style={{ position: 'relative' }}>
                  <Tag size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    id="placa"
                    name="placa"
                    type="text"
                    className="input-premium"
                    placeholder="Ex: ABC-1234"
                    value={formData.placa}
                    onChange={handleChange}
                    style={{ width: '100%', paddingLeft: '44px', textTransform: 'uppercase' }}
                  />
                </div>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="observacoes">Observações Especiais</label>
              <div style={{ position: 'relative' }}>
                <AlignLeft size={18} style={{ position: 'absolute', left: '14px', top: '24px', color: 'var(--text-muted)' }} />
                <textarea
                  id="observacoes"
                  name="observacoes"
                  className="input-premium"
                  placeholder="Instruções de cuidados especiais, detalhes de acabamento ou preferências do cliente."
                  value={formData.observacoes}
                  onChange={handleChange}
                  rows={3}
                  style={{ width: '100%', paddingLeft: '44px', resize: 'vertical', minHeight: '100px' }}
                />
              </div>
            </div>
          </GlassCard>

          {/* Botão de Enviar */}
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end', marginTop: '10px' }}>
            <Link to="/clientes" className="btn btn-secondary" style={{ padding: '14px 28px' }}>
              Cancelar
            </Link>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={isLoading}
              style={{ minWidth: '220px', padding: '14px 28px', fontSize: '1rem', fontWeight: 600 }}
            >
              <Save size={20} />
              <span>{isLoading ? 'Salvando...' : 'Salvar Cliente'}</span>
            </button>
          </div>

        </div>
      </form>
    </div>
  );
};

export default CadastroCliente;
