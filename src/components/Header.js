import React from 'react';
import styles from './Header.module.css';
import Link from 'next/link';

const Header = () => {
  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <div className={styles.brand}>
          <Link href="/">
            <h1>💰 Finances</h1>
          </Link>
        </div>
        
        <nav className={styles.nav}>
          <Link href="/" className={styles.navLink}>
            Dashboard
          </Link>
          <Link href="/transacoes" className={styles.navLink}>
            Transações
          </Link>
          <Link href="/contas" className={styles.navLink}>
            Contas
          </Link>
          <Link href="/orcamentos" className={styles.navLink}>
            Orçamentos
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default Header;