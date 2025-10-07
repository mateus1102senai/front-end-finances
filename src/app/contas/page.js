'use client';

import React, { useState, useEffect } from 'react';
import { Layout, Card, Button, Modal } from '../../components';
import { contaService } from '../../services';
import ContaForm from './ContaForm';
import styles from './contas.module.css';

export default function ContasPage() {
  const [contas, setContas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingConta, setEditingConta] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadContas();
  }, []);

  const loadContas = async () => {
    try {
      setLoading(true);
      const data = await contaService.getAll();
      setContas(data || []);
      setError(null);
    } catch (error) {
      console.error('Erro ao carregar contas:', error);
      setError(error.message);
      setContas([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingConta(null);
    setIsModalOpen(true);
  };

  const handleEdit = (conta) => {
    setEditingConta(conta);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Tem certeza que deseja excluir esta conta?')) {
      return;
    }

    try {
      await contaService.delete(id);
      setContas(contas.filter(c => c.id !== id));
    } catch (error) {
      console.error('Erro ao excluir conta:', error);
      alert('Erro ao excluir conta: ' + error.message);
    }
  };

  const handleSubmit = async (contaData) => {
    try {
      if (editingConta) {
        const updated = await contaService.update(editingConta.id, contaData);
        setContas(contas.map(c => c.id === editingConta.id ? updated : c));
      } else {
        const created = await contaService.create(contaData);
        setContas([created, ...contas]);
      }
      
      setIsModalOpen(false);
      setEditingConta(null);
    } catch (error) {
      console.error('Erro ao salvar conta:', error);
      throw error;
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingConta(null);
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const filteredContas = contas.filter(conta =>
    conta.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    conta.tipo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalSaldo = filteredContas.reduce((total, conta) => total + conta.saldo_atual, 0);

  if (loading) {
    return (
      <Layout>
        <div className={styles.loading}>
          <h2>Carregando contas...</h2>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <h1>Contas</h1>
            <p>Gerencie todas as suas contas bancárias</p>
          </div>
          <Button onClick={handleCreate}>
            🏦 Nova Conta
          </Button>
        </div>

        {error && (
          <div className={styles.error}>
            <p>Erro: {error}</p>
            <Button onClick={loadContas}>Tentar novamente</Button>
          </div>
        )}

        <div className={styles.summary}>
          <Card className={styles.summaryCard}>
            <div className={styles.summaryContent}>
              <h3>Saldo Total</h3>
              <p className={styles.totalValue}>{formatCurrency(totalSaldo)}</p>
            </div>
          </Card>
          <Card className={styles.summaryCard}>
            <div className={styles.summaryContent}>
              <h3>Total de Contas</h3>
              <p className={styles.countValue}>{filteredContas.length}</p>
            </div>
          </Card>
        </div>

        <Card>
          <div className={styles.filters}>
            <div className={styles.searchBox}>
              <input
                type="text"
                placeholder="Buscar contas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={styles.searchInput}
              />
            </div>
          </div>

          {filteredContas.length > 0 ? (
            <div className={styles.grid}>
              {filteredContas.map(conta => (
                <Card key={conta.id} className={styles.contaCard}>
                  <div className={styles.contaHeader}>
                    <h3>{conta.nome}</h3>
                    <span className={styles.tipo}>{conta.tipo}</span>
                  </div>
                  <div className={styles.contaBody}>
                    <div className={styles.saldos}>
                      <div>
                        <label>Saldo Inicial:</label>
                        <span>{formatCurrency(conta.saldo_inicial)}</span>
                      </div>
                      <div>
                        <label>Saldo Atual:</label>
                        <span className={styles.saldoAtual}>{formatCurrency(conta.saldo_atual)}</span>
                      </div>
                    </div>
                    <div className={styles.info}>
                      <small>Criada em: {formatDate(conta.createdAt)}</small>
                      <small>Atualizada em: {formatDate(conta.updatedAt)}</small>
                    </div>
                  </div>
                  <div className={styles.contaActions}>
                    <Button size="small" variant="secondary" onClick={() => handleEdit(conta)}>
                      ✏️ Editar
                    </Button>
                    <Button size="small" variant="danger" onClick={() => handleDelete(conta.id)}>
                      🗑️ Excluir
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className={styles.empty}>
              <h3>Nenhuma conta encontrada</h3>
              {searchTerm ? (
                <p>Tente alterar os filtros de busca.</p>
              ) : (
                <p>Comece criando sua primeira conta.</p>
              )}
              {!searchTerm && (
                <Button onClick={handleCreate}>
                  🏦 Nova Conta
                </Button>
              )}
            </div>
          )}
        </Card>

        <Modal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          title={editingConta ? 'Editar Conta' : 'Nova Conta'}
          size="medium"
        >
          <ContaForm
            conta={editingConta}
            onSubmit={handleSubmit}
            onCancel={handleCloseModal}
          />
        </Modal>
      </div>
    </Layout>
  );
}