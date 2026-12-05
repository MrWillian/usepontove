"use client";

import { unstable_rethrow } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import type { ActionError } from "@/app/admin/actions";
import styles from "./RemovePeca.module.css";

const REMOVE_ERROR = "Não foi possível remover. Tente novamente.";

type Props = {
  id: string;
  nome: string;
  remove: (id: string) => Promise<ActionError>;
};

export function RemovePeca({ id, nome, remove }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function open() {
    setError(null);
    dialog.current?.showModal();
  }

  function confirm() {
    startTransition(async () => {
      let result: ActionError;
      try {
        // Success redirects to /admin?ok=removida: let Next's redirect through.
        result = await remove(id);
      } catch (thrown) {
        unstable_rethrow(thrown);
        result = { error: REMOVE_ERROR };
      }
      setError(result.error);
    });
  }

  return (
    <>
      <button type="button" className={styles.trigger} onClick={open}>
        Remover
      </button>
      <dialog ref={dialog} className={styles.dialog}>
        <p>Remover a peça &quot;{nome}&quot;? Isso não pode ser desfeito.</p>
        {error ? (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        ) : null}
        <div className={styles.actions}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={confirm}
            disabled={pending}
          >
            Remover
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => dialog.current?.close()}
            disabled={pending}
          >
            Cancelar
          </button>
        </div>
      </dialog>
    </>
  );
}
