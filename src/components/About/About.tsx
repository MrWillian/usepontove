import Image from "next/image";
import styles from "./About.module.css";

export function About() {
  return (
    <section className={styles.about} id="sobre">
      <div className={`container ${styles.grid}`}>
        <div className={`photo ${styles.photo}`}>
          <Image
            src="/images/sobre-artesa.jpg"
            alt="Ateliê Ponto Vê com peças de crochê expostas"
            fill
            sizes="(max-width: 860px) 100vw, 45vw"
            className={styles.image}
          />
        </div>
        <div>
          <p className="eyebrow">Sobre o ateliê</p>
          <h2>Cada peça carrega um pouco de quem faz</h2>
          <p>
            O Ponto Vê nasceu do amor pelo crochê e pelo trabalho feito à mão.
            Cada peça é pensada e produzida no ateliê, com fios selecionados e
            atenção a cada detalhe.
          </p>
          <p>
            Aqui você encontra peças prontas para levar e também pode encomendar
            algo feito especialmente para você, nas cores e medidas que
            preferir.
          </p>
        </div>
      </div>
    </section>
  );
}
