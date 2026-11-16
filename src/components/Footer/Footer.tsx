import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.foot}`}>
        <span>© 2026 Ponto Vê Ateliê de Crochê</span>
        <span>Feito à mão, com carinho.</span>
      </div>
    </footer>
  );
}
