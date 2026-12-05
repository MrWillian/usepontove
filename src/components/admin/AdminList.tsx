import Image from "next/image";
import Link from "next/link";
import type { ActionError } from "@/app/admin/actions";
import { fotoUrl, type Peca } from "@/lib/pecas/repo";
import { RemovePeca } from "./RemovePeca";
import styles from "./AdminList.module.css";

const FLASH: Record<string, string> = {
  salva: "Peça salva.",
  atualizada: "Peça atualizada.",
  removida: "Peça removida.",
};

type Props = {
  pecas: Peca[];
  ok?: string;
  remove: (id: string) => Promise<ActionError>;
  signOut: () => Promise<void>;
};

export function AdminList({ pecas, ok, remove, signOut }: Props) {
  const flash = ok ? FLASH[ok] : undefined;

  return (
    <section className={styles.section}>
      <div className={styles.top}>
        <h1>Peças</h1>
        <div className={styles.tools}>
          <Link href="/admin/pecas/nova" className="btn btn-primary">
            Nova peça
          </Link>
          <form action={signOut}>
            <button type="submit" className={`btn btn-outline ${styles.sair}`}>
              Sair
            </button>
          </form>
        </div>
      </div>

      {flash ? (
        <p role="status" className={styles.flash}>
          {flash}
        </p>
      ) : null}

      {pecas.length === 0 ? (
        <p className={styles.empty}>Nenhuma peça cadastrada ainda.</p>
      ) : (
        <ul className={styles.list}>
          {pecas.map((peca) => (
            <li key={peca.id} className={styles.row}>
              <Image
                src={fotoUrl(peca.fotoPath)}
                alt={peca.nome}
                width={72}
                height={72}
                className={styles.photo}
              />
              <span className={styles.name}>{peca.nome}</span>
              <div className={styles.actions}>
                <Link href={`/admin/pecas/${peca.id}/editar`} className={styles.edit}>
                  Editar
                </Link>
                <RemovePeca id={peca.id} nome={peca.nome} remove={remove} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
