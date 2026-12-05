import { WHATSAPP_URL } from "@/lib/contact";
import Image from "next/image";
import Link from "next/link";
import styles from "./Hero.module.css";

export function Hero() {
  return (
    <section className={styles.hero}>
      <div className={`container ${styles.grid}`}>
        <div>
          <p className="eyebrow">Ateliê de crochê · Bahia</p>
          <h1>
            Peças artesanais feitas <em>100% à mão</em>
          </h1>
          <p className="lead">
            Crochê feito com calma e cuidado, ponto a ponto. Peças prontas e sob
            medida, com envio para todo o Brasil.
          </p>
          <div className={styles.actions}>
            <a
              className="btn btn-primary"
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
                <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
              </svg>
              Fale no WhatsApp
            </a>
            <a
              className="btn btn-outline"
              href="https://instagram.com/usepontove"
              target="_blank"
              rel="noopener"
            >
              Ver no Instagram
            </a>
            <Link href="/pecas" className="btn btn-outline">
              Ver peças
            </Link>
          </div>
        </div>
        <div className={`photo ${styles.photo}`}>
          <Image
            src="/images/peca-destaque.jpg"
            alt="Peça de crochê creme com aplicações prateadas, exposta em manequim"
            fill
            sizes="(max-width: 860px) 100vw, 45vw"
            priority
            className={styles.image}
          />
        </div>
      </div>
    </section>
  );
}
