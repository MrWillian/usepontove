import Link from "next/link";
import styles from "./Header.module.css";

export function Header() {
  return (
    <header className={styles.header}>
      <div className={`container ${styles.nav}`}>
        <Link href="/" className={styles.logo} aria-label="Ponto Vê Ateliê, início">
          <span className={styles.logoName}>Ponto Vê</span>
          <span className={styles.logoSub}>Ateliê</span>
        </Link>
        <nav className={styles.navLinks}>
          <Link href="/#sobre">Sobre</Link>
          <Link href="/#como-funciona">Como funciona</Link>
          <Link href="/#contato">Contato</Link>
          <Link href="/pecas">Peças</Link>
        </nav>
      </div>
    </header>
  );
}
