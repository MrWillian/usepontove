import Image from "next/image";
import { fotoUrl, type Peca } from "@/lib/pecas/repo";
import { whatsappHref } from "@/lib/pecas/rules";
import styles from "./PecaCard.module.css";

export function PecaCard({ peca }: { peca: Peca }) {
  return (
    <article className={styles.card}>
      <div className={styles.photo}>
        <Image
          src={fotoUrl(peca.fotoPath)}
          alt={peca.nome}
          fill
          sizes="(max-width: 860px) 100vw, 33vw"
          className={styles.image}
        />
      </div>
      <div className={styles.body}>
        <h3 className={styles.name}>{peca.nome}</h3>
        <p className={styles.description}>{peca.descricao}</p>
        <a
          className={`btn btn-primary ${styles.action}`}
          href={whatsappHref(peca.nome)}
          target="_blank"
          rel="noopener"
        >
          Quero essa peça
        </a>
      </div>
    </article>
  );
}
