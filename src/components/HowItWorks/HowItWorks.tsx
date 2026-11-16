import styles from "./HowItWorks.module.css";

export function HowItWorks() {
  return (
    <section className={styles.how} id="como-funciona">
      <div className="container">
        <div className={styles.head}>
          <p className="eyebrow">Como funciona</p>
          <h2>Do novelo até a sua casa</h2>
          <p>Atendimento personalizado do primeiro contato até a entrega.</p>
        </div>
        <div className={styles.cards}>
          <article className={styles.card}>
            <div className={styles.icon}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6.3 8.5h11.4l1.3 11.5H5z" />
                <path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" />
              </svg>
            </div>
            <h3>Peças prontas</h3>
            <p>
              Confira o que está disponível no Instagram e garanta a sua pelo
              WhatsApp.
            </p>
          </article>
          <article className={styles.card}>
            <div className={styles.icon}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="8" />
                <path d="M5 9c4 0 8 2 11 7M7 5.5c3 1 6 4 8 9.5M4.5 13.5c3-.5 6 .5 8.5 5" />
              </svg>
            </div>
            <h3>Sob medida</h3>
            <p>
              Escolha cores, tamanhos e modelos. A gente conversa e cria a peça
              junto com você.
            </p>
          </article>
          <article className={styles.card}>
            <div className={styles.icon}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 7.5l9-4.5 9 4.5v9L12 21l-9-4.5z" />
                <path d="M3 7.5l9 4.5 9-4.5M12 12v9" />
              </svg>
            </div>
            <h3>Envio para todo o Brasil</h3>
            <p>
              Peças embaladas com carinho e enviadas da Bahia para qualquer
              lugar do país.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
