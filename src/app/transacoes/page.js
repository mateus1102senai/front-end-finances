'use client';

import React, { useState, useEffect } from 'react';
import { Layout, Card, Button, Modal } from '../../components';
import { transacaoService } from '../../services';
import TransacaoForm from './TransacaoForm';
import styles from './transacoes.module.css';

export default function TransacoesPage() {
  const [transacoes, setTransacoes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransacao, setEditingTransacao] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadTransacoes();
  }, []);

  const loadTransacoes = async () => {
    try {
      setLoading(true);
      const data = await transacaoService.getAll();
      setTransacoes(data || []);
      setError(null);
    } catch (error) {
      console.error('Erro ao carregar transações:', error);
      setError(error.message);
      setTransacoes([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingTransacao(null);
    setIsModalOpen(true);
  };

  const handleEdit = (transacao) => {
    setEditingTransacao(transacao);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Tem certeza que deseja excluir esta transação?')) {
      return;
    }

    try {
      await transacaoService.delete(id);
      setTransacoes(transacoes.filter(t => t.id !== id));
    } catch (error) {
      console.error('Erro ao excluir transação:', error);
      alert('Erro ao excluir transação: ' + error.message);
    }
  };

  const handleSubmit = async (transacaoData) => {
    try {
      if (editingTransacao) {
        const updated = await transacaoService.update(editingTransacao.id, transacaoData);
        setTransacoes(transacoes.map(t => 
          t.id === editingTransacao.id ? updated : t
        ));
      } else {
        const created = await transacaoService.create(transacaoData);
        setTransacoes([created, ...transacoes]);
      }
      
      setIsModalOpen(false);
      setEditingTransacao(null);
    } catch (error) {
      console.error('Erro ao salvar transação:', error);
      throw error; // Re-throw para o form tratar
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTransacao(null);
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredTransacoes = transacoes.filter(transacao =>
    transacao.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    transacao.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <Layout>
        <div className={styles.loading}>
          <h2>Carregando transações...</h2>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <h1>Transações</h1>
            <p>Gerencie todas as suas transações financeiras</p>
          </div>
          <Button onClick={handleCreate}>
            ➕ Nova Transação
          </Button>
        </div>

        {error && (
          <div className={styles.error}>
            <p>Erro: {error}</p>
            <Button onClick={loadTransacoes}>Tentar novamente</Button>
          </div>
        )}

        <Card>
          <div className={styles.filters}>
            <div className={styles.searchBox}>
              <input
                type="text"
                placeholder="Buscar transações..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={styles.searchInput}
              />
            </div>
            <div className={styles.summary}>
              <span className={styles.count}>
                {filteredTransacoes.length} transação(ões) encontrada(s)
              </span>
            </div>
          </div>

          {filteredTransacoes.length > 0 ? (
            <div className={styles.tableContainer}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>Descrição</th>
                    <th>Valor</th>
                    <th>Saldo Antes</th>
                    <th>Saldo Depois</th>
                    <th>Data</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransacoes.map(transacao => (
                    <tr key={transacao.id}>
                      <td className={styles.name}>{transacao.name}</td>
                      <td className={styles.description}>
                        {transacao.description || '-'}
                      </td>
                      <td className={`${styles.value} ${
                        transacao.valor > 0 ? styles.positive : styles.negative
                      }`}>
                        {formatCurrency(transacao.valor)}
                      </td>
                      <td>{formatCurrency(transacao.saldo_antes)}</td>
                      <td>{formatCurrency(transacao.saldo_depois)}</td>
                      <td className={styles.date}>
                        {formatDate(transacao.createdAt)}
                      </td>
                      <td className={styles.actions}>
                        <Button
                          size="small"
                          variant="secondary"
                          onClick={() => handleEdit(transacao)}
                        >
                          ✏️ Editar
                        </Button>
                        <Button
                          size="small"
                          variant="danger"
                          onClick={() => handleDelete(transacao.id)}
                        >
                          🗑️ Excluir
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className={styles.empty}>
              <h3>Nenhuma transação encontrada</h3>
              {searchTerm ? (
                <p>Tente alterar os filtros de busca.</p>
              ) : (
                <p>Comece criando sua primeira transação.</p>
              )}
              {!searchTerm && (
                <Button onClick={handleCreate}>
                  ➕ Nova Transação
                </Button>
              )}
            </div>
          )}
        </Card>

        <Modal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          title={editingTransacao ? 'Editar Transação' : 'Nova Transação'}
          size="medium"
        >
          <TransacaoForm
            transacao={editingTransacao}
            onSubmit={handleSubmit}
            onCancel={handleCloseModal}
          />
        </Modal>
      </div>
    </Layout>
  );
}