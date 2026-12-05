"use client";

import Image from "next/image";
import { unstable_rethrow } from "next/navigation";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { getURLFromRedirectError } from "next/dist/client/components/redirect";
import { useState, useTransition, type FormEvent } from "react";
import type { ActionError, SavePecaInput } from "@/app/admin/actions";
import { fotoUrl, type Peca } from "@/lib/pecas/repo";
import {
  DESCRICAO_MAX,
  fotoPath,
  NOME_MAX,
  validatePeca,
  type PecaErrors,
} from "@/lib/pecas/rules";
import styles from "./PecaForm.module.css";

const SAVE_ERROR = "Não foi possível salvar. Tente novamente.";

type Props = {
  mode: "create" | "edit";
  peca?: Peca;
  save: (input: SavePecaInput) => Promise<ActionError>;
  upload: (path: string, file: File) => Promise<void>;
  removeUpload: (path: string) => Promise<void>;
  hasSession: () => Promise<boolean>;
  goToLogin: () => void;
};

const LOGIN_PATH = "/admin/login";

function redirectsToLogin(thrown: unknown) {
  return isRedirectError(thrown) && getURLFromRedirectError(thrown) === LOGIN_PATH;
}

export function PecaForm({ mode, peca, save, upload, removeUpload, hasSession, goToLogin }: Props) {
  const [nome, setNome] = useState(peca?.nome ?? "");
  const [descricao, setDescricao] = useState(peca?.descricao ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<PecaErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validatePeca(
      { nome, descricao, foto: file ? { type: file.type, size: file.size } : undefined },
      mode,
    );
    setErrors(found);
    setError(null);
    if (Object.keys(found).length > 0) return;

    startTransition(async () => {
      let path: string | undefined;
      if (file) {
        // A dead session would fail the upload on RLS: send the artisan to login instead.
        if (!(await hasSession().catch(() => true))) {
          goToLogin();
          return;
        }
        path = fotoPath(crypto.randomUUID(), file.type);
        try {
          await upload(path, file);
        } catch {
          setError(SAVE_ERROR);
          return;
        }
      }

      let result: ActionError;
      try {
        // Success redirects to /admin: the call then rejects with Next's
        // redirect error, which must reach the router untouched.
        result = await save({ id: peca?.id, nome, descricao, fotoPath: path });
      } catch (thrown) {
        // Session gone: the photo will never be used. A redirect to /admin
        // after a successful save keeps it.
        if (path && redirectsToLogin(thrown)) await removeUpload(path).catch(() => {});
        unstable_rethrow(thrown);
        result = { error: SAVE_ERROR };
      }
      if (path) await removeUpload(path).catch(() => {});
      setError(result.error);
    });
  }

  const describedBy = (field: keyof PecaErrors) =>
    errors[field] ? `peca-${field}-erro` : undefined;

  return (
    <form onSubmit={submit} noValidate className={styles.form}>
      <div className={styles.field}>
        <label htmlFor="peca-nome">Nome</label>
        <input
          id="peca-nome"
          name="nome"
          value={nome}
          maxLength={NOME_MAX}
          onChange={(e) => setNome(e.target.value)}
          aria-invalid={Boolean(errors.nome)}
          aria-describedby={describedBy("nome")}
        />
        {errors.nome ? (
          <p id="peca-nome-erro" className={styles.fieldError}>
            {errors.nome}
          </p>
        ) : null}
      </div>

      <div className={styles.field}>
        <label htmlFor="peca-descricao">Descrição</label>
        <textarea
          id="peca-descricao"
          name="descricao"
          rows={5}
          value={descricao}
          maxLength={DESCRICAO_MAX}
          onChange={(e) => setDescricao(e.target.value)}
          aria-invalid={Boolean(errors.descricao)}
          aria-describedby={describedBy("descricao")}
        />
        {errors.descricao ? (
          <p id="peca-descricao-erro" className={styles.fieldError}>
            {errors.descricao}
          </p>
        ) : null}
      </div>

      <div className={styles.field}>
        <label htmlFor="peca-foto">Foto</label>
        {peca ? (
          <Image
            src={fotoUrl(peca.fotoPath)}
            alt={`Foto atual de ${peca.nome}`}
            width={160}
            height={160}
            className={styles.preview}
          />
        ) : null}
        <input
          id="peca-foto"
          name="foto"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          aria-invalid={Boolean(errors.foto)}
          aria-describedby={describedBy("foto")}
        />
        {errors.foto ? (
          <p id="peca-foto-erro" className={styles.fieldError}>
            {errors.foto}
          </p>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      ) : null}
      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? "Salvando…" : "Salvar"}
      </button>
    </form>
  );
}
