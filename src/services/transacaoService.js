import apiService from './apiService';

class TransacaoService {
  // Listar todas as transações
  async getAll() {
    return apiService.get('/transacoes');
  }

  // Buscar transação por ID
  async getById(id) {
    return apiService.get(`/transacoes/${id}`);
  }

  // Criar nova transação
  async create(transacaoData) {
    // Validação básica dos campos obrigatórios
    if (!transacaoData.name || !transacaoData.valor || 
        transacaoData.saldo_antes === undefined || 
        transacaoData.saldo_depois === undefined) {
      throw new Error('Campos obrigatórios: name, valor, saldo_antes, saldo_depois');
    }

    return apiService.post('/transacoes', transacaoData);
  }

  // Atualizar transação
  async update(id, transacaoData) {
    return apiService.put(`/transacoes/${id}`, transacaoData);
  }

  // Deletar transação
  async delete(id) {
    return apiService.delete(`/transacoes/${id}`);
  }

  // Buscar transações por filtros (implementação futura)
  async search(filters = {}) {
    const params = new URLSearchParams();
    
    if (filters.name) params.append('name', filters.name);
    if (filters.valor_min) params.append('valor_min', filters.valor_min);
    if (filters.valor_max) params.append('valor_max', filters.valor_max);
    if (filters.data_inicio) params.append('data_inicio', filters.data_inicio);
    if (filters.data_fim) params.append('data_fim', filters.data_fim);

    const queryString = params.toString();
    const endpoint = queryString ? `/transacoes?${queryString}` : '/transacoes';
    
    return apiService.get(endpoint);
  }
}

const transacaoService = new TransacaoService();
export default transacaoService;