'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '../../components';
import styles from './TransacaoForm.module.css';

const TransacaoForm = ({ transacao, onSubmit, onCancel }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue
  } = useForm({
    defaultValues: {
      name: transacao?.name || '',
      description: transacao?.description || '',
      valor: transacao?.valor || '',
      saldo_antes: transacao?.saldo_antes || '',
      saldo_depois: transacao?.saldo_depois || ''
    }
  });

  // Observa mudanças nos campos para calcular saldo automático
  const valor = watch('valor');
  const saldoAntes = watch('saldo_antes');

  React.useEffect(() => {
    if (valor && saldoAntes) {
      const novoSaldo = parseFloat(saldoAntes) + parseFloat(valor);
      setValue('saldo_depois', novoSaldo.toFixed(2));
    }
  }, [valor, saldoAntes, setValue]);

  const onSubmitForm = async (data) => {
    try {
      setIsSubmitting(true);
      setError(null);

      // Converte strings para números
      const transacaoData = {
        ...data,
        valor: parseFloat(data.valor),
        saldo_antes: parseFloat(data.saldo_antes),
        saldo_depois: parseFloat(data.saldo_depois)
      };

      await onSubmit(transacaoData);
    } catch (error) {
      console.error('Erro ao salvar transação:', error);
      setError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmitForm)} className={styles.form}>
      {error && (
        <div className={styles.error}>
          <p>{error}</p>
        </div>
      )}

      <div className={styles.formGroup}>
        <label htmlFor="name" className={styles.label}>
          Nome da Transação *
        </label>
        <input
          id="name"
          type="text"
          className={`${styles.input} ${errors.name ? styles.inputError : ''}`}
          {...register('name', {
            required: 'Nome é obrigatório',
            minLength: {
              value: 2,
              message: 'Nome deve ter pelo menos 2 caracteres'
            }
          })}
        />
        {errors.name && (
          <span className={styles.errorMessage}>{errors.name.message}</span>
        )}
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="description" className={styles.label}>
          Descrição
        </label>
        <textarea
          id="description"
          rows={3}
          className={styles.textarea}
          placeholder="Descreva a transação (opcional)"
          {...register('description')}
        />
      </div>

      <div className={styles.formRow}>
        <div className={styles.formGroup}>
          <label htmlFor="valor" className={styles.label}>
            Valor *
          </label>
          <input
            id="valor"
            type="number"
            step="0.01"
            className={`${styles.input} ${errors.valor ? styles.inputError : ''}`}
            placeholder="0.00"
            {...register('valor', {
              required: 'Valor é obrigatório',
              valueAsNumber: false,
              validate: value => {
                const num = parseFloat(value);
                return !isNaN(num) || 'Valor deve ser um número válido';
              }
            })}
          />
          {errors.valor && (
            <span className={styles.errorMessage}>{errors.valor.message}</span>
          )}
          <small className={styles.hint}>
            Use valores positivos para receitas e negativos para despesas
          </small>
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="saldo_antes" className={styles.label}>
            Saldo Antes *
          </label>
          <input
            id="saldo_antes"
            type="number"
            step="0.01"
            className={`${styles.input} ${errors.saldo_antes ? styles.inputError : ''}`}
            placeholder="0.00"
            {...register('saldo_antes', {
              required: 'Saldo antes é obrigatório',
              valueAsNumber: false,
              validate: value => {
                const num = parseFloat(value);
                return !isNaN(num) || 'Saldo deve ser um número válido';
              }
            })}
          />
          {errors.saldo_antes && (
            <span className={styles.errorMessage}>{errors.saldo_antes.message}</span>
          )}
        </div>
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="saldo_depois" className={styles.label}>
          Saldo Depois *
        </label>
        <input
          id="saldo_depois"
          type="number"
          step="0.01"
          className={`${styles.input} ${errors.saldo_depois ? styles.inputError : ''}`}
          placeholder="0.00"
          {...register('saldo_depois', {
            required: 'Saldo depois é obrigatório',
            valueAsNumber: false,
            validate: value => {
              const num = parseFloat(value);
              return !isNaN(num) || 'Saldo deve ser um número válido';
            }
          })}
        />
        {errors.saldo_depois && (
          <span className={styles.errorMessage}>{errors.saldo_depois.message}</span>
        )}
        <small className={styles.hint}>
          Este campo é calculado automaticamente quando você preenche valor e saldo antes
        </small>
      </div>

      <div className={styles.actions}>
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Salvando...' : (transacao ? 'Atualizar' : 'Criar')}
        </Button>
      </div>
    </form>
  );
};

export default TransacaoForm;