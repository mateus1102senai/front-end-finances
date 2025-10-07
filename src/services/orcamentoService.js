import apiService from './apiService';

class OrcamentoService {
  // Listar todos os orçamentos
  async getAll() {
    return apiService.get('/orcamentos');
  }

  // Buscar orçamento por ID
  async getById(id) {
    return apiService.get(`/orcamentos/${id}`);
  }

  // Criar novo orçamento
  async create(orcamentoData) {
    // Validação básica dos campos obrigatórios
    if (!orcamentoData.nome || 
        orcamentoData.valor_limite === undefined || 
        orcamentoData.valor_gasto === undefined ||
        !orcamentoData.periodo_inicio || 
        !orcamentoData.periodo_fim) {
      throw new Error('Campos obrigatórios: nome, valor_limite, valor_gasto, periodo_inicio, periodo_fim');
    }

    return apiService.post('/orcamentos', orcamentoData);
  }

  // Atualizar orçamento
  async update(id, orcamentoData) {
    return apiService.put(`/orcamentos/${id}`, orcamentoData);
  }

  // Deletar orçamento
  async delete(id) {
    return apiService.delete(`/orcamentos/${id}`);
  }

  // Buscar orçamentos ativos (período atual)
  async getAtivos() {
    const hoje = new Date().toISOString().split('T')[0];
    return apiService.get(`/orcamentos?data_atual=${hoje}`);
  }

  // Buscar orçamentos por filtros (implementação futura)
  async search(filters = {}) {
    const params = new URLSearchParams();
    
    if (filters.nome) params.append('nome', filters.nome);
    if (filters.valor_limite_min) params.append('valor_limite_min', filters.valor_limite_min);
    if (filters.valor_limite_max) params.append('valor_limite_max', filters.valor_limite_max);
    if (filters.data_inicio) params.append('data_inicio', filters.data_inicio);
    if (filters.data_fim) params.append('data_fim', filters.data_fim);

    const queryString = params.toString();
    const endpoint = queryString ? `/orcamentos?${queryString}` : '/orcamentos';
    
    return apiService.get(endpoint);
  }

  // Calcular progresso do orçamento (%)
  calcularProgresso(orcamento) {
    if (!orcamento.valor_limite || orcamento.valor_limite === 0) return 0;
    return Math.min((orcamento.valor_gasto / orcamento.valor_limite) * 100, 100);
  }

  // Verificar se orçamento está excedido
  isExcedido(orcamento) {
    return orcamento.valor_gasto > orcamento.valor_limite;
  }

  // Calcular valor restante
  calcularRestante(orcamento) {
    return Math.max(orcamento.valor_limite - orcamento.valor_gasto, 0);
  }
}

const orcamentoService = new OrcamentoService();
export default orcamentoService;