import apiService from './apiService';

class ContaService {
  // Listar todas as contas
  async getAll() {
    return apiService.get('/contas');
  }

  // Buscar conta por ID
  async getById(id) {
    return apiService.get(`/contas/${id}`);
  }

  // Criar nova conta
  async create(contaData) {
    // Validação básica dos campos obrigatórios
    if (!contaData.nome || !contaData.tipo || 
        contaData.saldo_inicial === undefined || 
        contaData.saldo_atual === undefined) {
      throw new Error('Campos obrigatórios: nome, tipo, saldo_inicial, saldo_atual');
    }

    return apiService.post('/contas', contaData);
  }

  // Atualizar conta
  async update(id, contaData) {
    return apiService.put(`/contas/${id}`, contaData);
  }

  // Deletar conta
  async delete(id) {
    return apiService.delete(`/contas/${id}`);
  }

  // Buscar contas por tipo
  async getByTipo(tipo) {
    return apiService.get(`/contas?tipo=${encodeURIComponent(tipo)}`);
  }

  // Buscar contas por filtros (implementação futura)
  async search(filters = {}) {
    const params = new URLSearchParams();
    
    if (filters.nome) params.append('nome', filters.nome);
    if (filters.tipo) params.append('tipo', filters.tipo);
    if (filters.saldo_min) params.append('saldo_min', filters.saldo_min);
    if (filters.saldo_max) params.append('saldo_max', filters.saldo_max);

    const queryString = params.toString();
    const endpoint = queryString ? `/contas?${queryString}` : '/contas';
    
    return apiService.get(endpoint);
  }
}

const contaService = new ContaService();
export default contaService;