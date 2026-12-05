import type { Peca } from "@/lib/pecas/repo";
import { PecaCard } from "./PecaCard";
import styles from "./Gallery.module.css";

export function Gallery({
  pecas = [],
  error = false,
}: {
  pecas?: Peca[];
  error?: boolean;
}) {
  if (error) {
    return (
      <p className={styles.message}>
        Não foi possível carregar as peças agora. Tente novamente mais tarde.
      </p>
    );
  }

  if (pecas.length === 0) {
    return <p className={styles.message}>Novas peças em breve.</p>;
  }

  return (
    <ul className={styles.grid}>
      {pecas.map((peca) => (
        <li key={peca.id}>
          <PecaCard peca={peca} />
        </li>
      ))}
    </ul>
  );
}
