'use client';

import React, { useState, useEffect } from 'react';
import { Layout, Card, Button } from '../components';
import { transacaoService, contaService, orcamentoService } from '../services';
import styles from './page.module.css';

export default function Home() {
  const [dashboard, setDashboard] = useState({
    resumo: {
      totalContas: 0,
      saldoTotal: 0,
      transacoesHoje: 0,
      orcamentosAtivos: 0
    },
    loading: true,
    error: null
  });

  const [recentTransactions, setRecentTransactions] = useState([]);
  const [contas, setContas] = useState([]);
  const [orcamentos, setOrcamentos] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setDashboard(prev => ({ ...prev, loading: true }));

      // Carrega dados em paralelo
      const [transacoesData, contasData, orcamentosData] = await Promise.all([
        transacaoService.getAll(),
        contaService.getAll(),
        orcamentoService.getAll()
      ]);

      // Calcula resumo
      const saldoTotal = contasData.reduce((total, conta) => total + conta.saldo_atual, 0);
      const hoje = new Date().toDateString();
      const transacoesHoje = transacoesData.filter(t => 
        new Date(t.createdAt).toDateString() === hoje
      ).length;

      setRecentTransactions(transacoesData.slice(0, 5)); // Últimas 5 transações
      setContas(contasData.slice(0, 4)); // Primeiras 4 contas
      setOrcamentos(orcamentosData.slice(0, 3)); // Primeiros 3 orçamentos

      setDashboard({
        resumo: {
          totalContas: contasData.length,
          saldoTotal,
          transacoesHoje,
          orcamentosAtivos: orcamentosData.length
        },
        loading: false,
        error: null
      });

    } catch (error) {
      console.error('Erro ao carregar dashboard:', error);
      setDashboard(prev => ({
        ...prev,
        loading: false,
        error: 'Erro ao carregar dados do dashboard'
      }));
    }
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

  if (dashboard.loading) {
    return (
      <Layout>
        <div className={styles.loading}>
          <h2>Carregando dashboard...</h2>
        </div>
      </Layout>
    );
  }

  if (dashboard.error) {
    return (
      <Layout>
        <div className={styles.error}>
          <h2>Erro ao carregar dashboard</h2>
          <p>{dashboard.error}</p>
          <Button onClick={loadDashboardData}>Tentar novamente</Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className={styles.dashboard}>
        <header className={styles.header}>
          <h1>Dashboard Financeiro</h1>
          <p>Bem-vindo ao seu controle financeiro pessoal</p>
        </header>

        {/* Cards de Resumo */}
        <div className={styles.summaryGrid}>
          <Card className={styles.summaryCard}>
            <div className={styles.summaryContent}>
              <div className={styles.summaryIcon}>💳</div>
              <div>
                <h3>{dashboard.resumo.totalContas}</h3>
                <p>Contas Cadastradas</p>
              </div>
            </div>
          </Card>

          <Card className={styles.summaryCard}>
            <div className={styles.summaryContent}>
              <div className={styles.summaryIcon}>💰</div>
              <div>
                <h3>{formatCurrency(dashboard.resumo.saldoTotal)}</h3>
                <p>Saldo Total</p>
              </div>
            </div>
          </Card>

          <Card className={styles.summaryCard}>
            <div className={styles.summaryContent}>
              <div className={styles.summaryIcon}>📊</div>
              <div>
                <h3>{dashboard.resumo.transacoesHoje}</h3>
                <p>Transações Hoje</p>
              </div>
            </div>
          </Card>

          <Card className={styles.summaryCard}>
            <div className={styles.summaryContent}>
              <div className={styles.summaryIcon}>🎯</div>
              <div>
                <h3>{dashboard.resumo.orcamentosAtivos}</h3>
                <p>Orçamentos Ativos</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Conteúdo Principal */}
        <div className={styles.mainContent}>
          {/* Transações Recentes */}
          <Card title="Transações Recentes" className={styles.transactionCard}>
            {recentTransactions.length > 0 ? (
              <div className={styles.transactionList}>
                {recentTransactions.map(transacao => (
                  <div key={transacao.id} className={styles.transactionItem}>
                    <div className={styles.transactionInfo}>
                      <h4>{transacao.name}</h4>
                      <p>{transacao.description}</p>
                      <small>{formatDate(transacao.createdAt)}</small>
                    </div>
                    <div className={`${styles.transactionValue} ${
                      transacao.valor > 0 ? styles.positive : styles.negative
                    }`}>
                      {formatCurrency(transacao.valor)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p>Nenhuma transação encontrada</p>
            )}
            <div className={styles.cardFooter}>
              <Button variant="outline" href="/transacoes">
                Ver todas as transações
              </Button>
            </div>
          </Card>

          {/* Contas */}
          <Card title="Suas Contas" className={styles.accountCard}>
            {contas.length > 0 ? (
              <div className={styles.accountList}>
                {contas.map(conta => (
                  <div key={conta.id} className={styles.accountItem}>
                    <div className={styles.accountInfo}>
                      <h4>{conta.nome}</h4>
                      <p>{conta.tipo}</p>
                    </div>
                    <div className={styles.accountBalance}>
                      {formatCurrency(conta.saldo_atual)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p>Nenhuma conta cadastrada</p>
            )}
            <div className={styles.cardFooter}>
              <Button variant="outline" href="/contas">
                Gerenciar contas
              </Button>
            </div>
          </Card>

          {/* Orçamentos */}
          <Card title="Orçamentos" className={styles.budgetCard}>
            {orcamentos.length > 0 ? (
              <div className={styles.budgetList}>
                {orcamentos.map(orcamento => {
                  const progresso = (orcamento.valor_gasto / orcamento.valor_limite) * 100;
                  return (
                    <div key={orcamento.id} className={styles.budgetItem}>
                      <div className={styles.budgetInfo}>
                        <h4>{orcamento.nome}</h4>
                        <p>{formatCurrency(orcamento.valor_gasto)} de {formatCurrency(orcamento.valor_limite)}</p>
                      </div>
                      <div className={styles.budgetProgress}>
                        <div 
                          className={styles.progressBar}
                          style={{ width: `${Math.min(progresso, 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p>Nenhum orçamento cadastrado</p>
            )}
            <div className={styles.cardFooter}>
              <Button variant="outline" href="/orcamentos">
                Gerenciar orçamentos
              </Button>
            </div>
          </Card>
        </div>

        {/* Ações Rápidas */}
        <Card title="Ações Rápidas" className={styles.quickActions}>
          <div className={styles.actionButtons}>
            <Button href="/transacoes/nova">
              ➕ Nova Transação
            </Button>
            <Button variant="secondary" href="/contas/nova">
              🏦 Nova Conta
            </Button>
            <Button variant="secondary" href="/orcamentos/novo">
              🎯 Novo Orçamento
            </Button>
          </div>
        </Card>
      </div>
    </Layout>
  );
}
