import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Calendar, Clock, DollarSign, AlignLeft, ArrowLeft, Save, Search, UserPlus, Car } from 'lucide-react';
import { db } from '../services/db';
import GlassCard from '../components/GlassCard';

const NovoAgendamento = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [clientes, setClientes] = useState([]);
  const [selectedCliente, setSelectedCliente] = useState(null);
  const [clientSearchText, setClientSearchText] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const [formData, setFormData] = useState({
    cliente_id: '',
    servico: 'Lavagem',
    data: '',
    hora: '',
    valor: '',
    status: 'Agendado',
    observacoes: ''
  });

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Auto-populates standard values for services
  const serviceDefaults = {
    'Lavagem': 150.00,
    'Polimento': 1200.00,
    'Cristalização': 600.00,
    'Higienização': 450.00,
    'Vitrificação': 2500.00,
    'Outro': ''
  };

  useEffect(() => {
    loadInitialData();
    // Fechar dropdown ao clicar fora
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [id]);

  const loadInitialData = async () => {
    setIsLoading(true);
    // Carrega clientes para a seleção
    const listClientes = await db.getClientes();
    setClientes(listClientes || []);

    if (isEditMode) {
      // Carrega dados do agendamento para edição
      const app = await db.getAgendamentoById(id);
      if (app) {
        setFormData({
          id: app.id,
          cliente_id: app.cliente_id,
          servico: app.servico,
          data: app.data,
          hora: app.hora,
          valor: app.valor,
          status: app.status,
          observacoes: app.observacoes
        });
        
        // Localiza e seta o cliente selecionado
        const cli = listClientes.find(c => c.id === app.cliente_id);
        if (cli) {
          setSelectedCliente(cli);
          setClientSearchText(cli.nome);
        }
      } else {
        setError('Agendamento não encontrado.');
      }
    } else {
      // Valor padrão para o dia de hoje
      setFormData(prev => ({
        ...prev,
        data: new Date().toISOString().split('T')[0]
      }));
    }
    setIsLoading(false);
  };

  // Se o serviço mudar e estivermos inserindo, preenche o valor padrão sugestivo
  const handleServiceChange = (e) => {
    const service = e.target.value;
    setFormData(prev => {
      const update = { ...prev, servico: service };
      if (!isEditMode && serviceDefaults[service] !== undefined) {
        update.valor = serviceDefaults[service];
      }
      return update;
    });
  };

  const handleClientSelect = (cliente) => {
    setSelectedCliente(cliente);
    setClientSearchText(cliente.nome);
    setFormData(prev => ({ ...prev, cliente_id: cliente.id }));
    setShowDropdown(false);
  };

  const handleSearchTextChange = (e) => {
    setClientSearchText(e.target.value);
    if (!showDropdown) setShowDropdown(true);
    // Limpa a seleção anterior se o texto for modificado
    if (selectedCliente && e.target.value !== selectedCliente.nome) {
      setSelectedCliente(null);
      setFormData(prev => ({ ...prev, cliente_id: '' }));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.cliente_id) {
      setError('Por favor, selecione um cliente válido da lista.');
      return;
    }
    if (!formData.servico) {
      setError('Selecione o serviço desejado.');
      return;
    }
    if (!formData.data) {
      setError('Preencha a data do serviço.');
      return;
    }
    if (!formData.hora) {
      setError('Preencha o horário do agendamento.');
      return;
    }
    if (formData.valor === '' || isNaN(formData.valor) || Number(formData.valor) < 0) {
      setError('Por favor, informe um valor numérico válido.');
      return;
    }

    setIsLoading(true);
    try {
      await db.saveAgendamento(formData);
      
      if (!isEditMode) {
        // Logica removida conforme solicitado
      }

      navigate('/agendamentos');
    } catch (err) {
      console.error(err);
      setError('Erro ao salvar agendamento. Verifique os campos e tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  // Filtra clientes no autocomplete dropdown
  const filteredClientes = clientes.filter(c => {
    const text = clientSearchText.toLowerCase();
    const vehicle = `${c.marca} ${c.modelo}`.toLowerCase();
    return (
      c.nome.toLowerCase().includes(text) ||
      c.placa.toLowerCase().includes(text) ||
      vehicle.includes(text)
    );
  });

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-title-group">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Link to="/agendamentos" style={{ color: 'var(--text-muted)' }} title="Voltar para Agendamentos">
              <ArrowLeft size={24} />
            </Link>
            <h1 className="page-title">{isEditMode ? 'Editar Agendamento' : 'Novo Agendamento'}</h1>
          </div>
          <p className="page-desc">
            {isEditMode 
              ? 'Edite as informações do agendamento, como data, hora, serviço e valor.' 
              : 'Agende um novo serviço para um cliente cadastrado.'}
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
          
          <GlassCard>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', color: 'var(--color-primary)' }}>
              Dados do Agendamento
            </h3>

            {/* Selecionar Cliente */}
            <div className="form-group search-dropdown-container" ref={dropdownRef}>
              <label htmlFor="cliente-search" style={{ display: 'flex', justifyContent: 'space-between' }}>
                Selecionar Cliente
                {!isEditMode && (
                  <Link to="/clientes/novo" style={{ color: 'var(--color-primary)', textDecoration: 'none', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <UserPlus size={12} />
                    Cadastrar Novo Cliente
                  </Link>
                )}
              </label>
              
              <div style={{ position: 'relative' }}>
                <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  id="cliente-search"
                  type="text"
                  className="input-premium"
                  placeholder="Pesquise por nome, veículo ou placa..."
                  value={clientSearchText}
                  onChange={handleSearchTextChange}
                  onFocus={() => setShowDropdown(true)}
                  style={{ width: '100%', paddingLeft: '44px' }}
                  disabled={isEditMode}
                />
              </div>

              {/* Dropdown de Resultados */}
              {showDropdown && !isEditMode && (
                <ul className="dropdown-results">
                  {filteredClientes.length === 0 ? (
                    <li style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center' }}>
                      Nenhum cliente encontrado.
                      <div style={{ marginTop: '8px' }}>
                        <Link to="/clientes/novo" className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                          Criar novo cadastro
                        </Link>
                      </div>
                    </li>
                  ) : (
                    filteredClientes.map(c => (
                      <li key={c.id} className="dropdown-item" onClick={() => handleClientSelect(c)}>
                        <div>
                          <div className="dropdown-item-title">{c.nome}</div>
                          <div className="dropdown-item-subtitle">{c.telefone}</div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--color-primary)' }}>
                          <Car size={14} />
                          {c.marca} {c.modelo} ({c.placa})
                        </div>
                      </li>
                    ))
                  )}
                </ul>
              )}

              {/* Informação visual do cliente selecionado */}
              {selectedCliente && (
                <div style={{ 
                  marginTop: '12px', 
                  padding: '12px 16px', 
                  background: 'rgba(244,180,0,0.04)', 
                  border: '1px dashed var(--border-color)', 
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}>
                  <div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Cliente Selecionado:</span>
                    <div style={{ fontWeight: 600, color: 'var(--text-main)', marginTop: '2px' }}>{selectedCliente.nome}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Veículo:</span>
                    <div style={{ color: 'var(--color-primary)', fontWeight: 500, fontSize: '0.9rem', marginTop: '2px' }}>
                      {selectedCliente.marca} {selectedCliente.modelo} ({selectedCliente.placa})
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Selecionar Serviço */}
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="servico">Serviço</label>
                <select
                  id="servico"
                  name="servico"
                  className="input-premium"
                  value={formData.servico}
                  onChange={handleServiceChange}
                  style={{ width: '100%', height: '48px', appearance: 'none', background: 'rgba(15,15,15,0.8) url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'24\' height=\'24\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23F4B400\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpolyline points=\'6 9 12 15 18 9\'%3E%3C/polyline%3E%3C/svg%3E") no-repeat right 16px center' }}
                >
                  <option value="Lavagem">Lavagem</option>
                  <option value="Polimento">Polimento</option>
                  <option value="Cristalização">Cristalização</option>
                  <option value="Higienização">Higienização</option>
                  <option value="Vitrificação">Vitrificação</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>

              {/* Valor */}
              <div className="form-group">
                <label htmlFor="valor">Valor do Serviço (R$)</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontWeight: 600 }}>R$</span>
                  <input
                    id="valor"
                    name="valor"
                    type="number"
                    step="0.01"
                    className="input-premium"
                    placeholder="0,00"
                    value={formData.valor}
                    onChange={handleChange}
                    style={{ width: '100%', paddingLeft: '44px' }}
                  />
                </div>
              </div>
            </div>

            {/* Data e Hora */}
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="data">Data do Agendamento</label>
                <div style={{ position: 'relative' }}>
                  <Calendar size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    id="data"
                    name="data"
                    type="date"
                    className="input-premium"
                    value={formData.data}
                    onChange={handleChange}
                    style={{ width: '100%', paddingLeft: '44px' }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="hora">Hora do Agendamento</label>
                <div style={{ position: 'relative' }}>
                  <Clock size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    id="hora"
                    name="hora"
                    type="time"
                    className="input-premium"
                    value={formData.hora}
                    onChange={handleChange}
                    style={{ width: '100%', paddingLeft: '44px' }}
                  />
                </div>
              </div>
            </div>

            {/* Se estiver editando, permite mudar o status diretamente */}
            {isEditMode && (
              <div className="form-group">
                <label htmlFor="status">Status do Agendamento</label>
                <select
                  id="status"
                  name="status"
                  className="input-premium"
                  value={formData.status}
                  onChange={handleChange}
                  style={{ width: '100%', height: '48px', appearance: 'none', background: 'rgba(15,15,15,0.8) url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'24\' height=\'24\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23F4B400\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpolyline points=\'6 9 12 15 18 9\'%3E%3C/polyline%3E%3C/svg%3E") no-repeat right 16px center' }}
                >
                  <option value="Agendado">Agendado</option>
                  <option value="Finalizado">Finalizado</option>
                  <option value="Cancelado">Cancelado</option>
                </select>
              </div>
            )}

            {/* Observações */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="observacoes">Observações / Detalhes Adicionais</label>
              <div style={{ position: 'relative' }}>
                <AlignLeft size={18} style={{ position: 'absolute', left: '14px', top: '24px', color: 'var(--text-muted)' }} />
                <textarea
                  id="observacoes"
                  name="observacoes"
                  className="input-premium"
                  placeholder="Instruções específicas para o serviço, restrições, produtos específicos ou solicitações do cliente."
                  value={formData.observacoes}
                  onChange={handleChange}
                  rows={4}
                  style={{ width: '100%', paddingLeft: '44px', resize: 'vertical', minHeight: '100px' }}
                />
              </div>
            </div>

          </GlassCard>

          {/* Botão de Enviar */}
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end', marginTop: '10px' }}>
            <Link to="/agendamentos" className="btn btn-secondary" style={{ padding: '14px 28px' }}>
              Cancelar
            </Link>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={isLoading}
              style={{ minWidth: '240px', padding: '14px 28px', fontSize: '1rem', fontWeight: 600 }}
            >
              <Save size={20} />
              <span>{isLoading ? 'Salvando...' : 'Salvar Agendamento'}</span>
            </button>
          </div>

        </div>
      </form>
    </div>
  );
};

export default NovoAgendamento;
