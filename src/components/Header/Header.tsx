import styles from "./Header.module.css";

export function Header() {
  return (
    <header className={styles.header}>
      <div className={`container ${styles.nav}`}>
        <a href="#" className={styles.logo} aria-label="Ponto Vê Ateliê, início">
          <span className={styles.logoName}>Ponto Vê</span>
          <span className={styles.logoSub}>Ateliê</span>
        </a>
        <nav className={styles.navLinks}>
          <a href="/#sobre">Sobre</a>
          <a href="/#como-funciona">Como funciona</a>
          <a href="/#contato">Contato</a>
          <a href="/pecas">Peças</a>
        </nav>
      </div>
    </header>
  );
}
