import { WHATSAPP_URL } from "@/lib/contact";
import styles from "./Contact.module.css";

export function Contact() {
  return (
    <section className={styles.contact} id="contato">
      <div className={`container ${styles.grid}`}>
        <div>
          <p className="eyebrow">Contato</p>
          <h2>Vamos conversar sobre a sua peça?</h2>
          <p className="lead">
            Tire dúvidas, faça sua encomenda ou peça um orçamento. O atendimento
            é feito pelo WhatsApp.
          </p>
          <a
            className="btn btn-primary"
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener"
          >
            Chamar no WhatsApp
          </a>
        </div>
        <ul className={styles.list}>
          <li>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
              </svg>
              <span>
                <span className={styles.label}>WhatsApp</span>
                <span className={styles.value}>(77) 99800-8300</span>
              </span>
            </a>
          </li>
          <li>
            <a
              href="https://instagram.com/usepontove"
              target="_blank"
              rel="noopener"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17" cy="7" r=".6" fill="currentColor" />
              </svg>
              <span>
                <span className={styles.label}>Instagram</span>
                <span className={styles.value}>@usepontove</span>
              </span>
            </a>
          </li>
          <li>
            <div>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
                <circle cx="12" cy="9.5" r="2.5" />
              </svg>
              <span>
                <span className={styles.label}>Localização</span>
                <span className={styles.value}>
                  Bahia · envio para todo o Brasil
                </span>
              </span>
            </div>
          </li>
        </ul>
      </div>
    </section>
  );
}
