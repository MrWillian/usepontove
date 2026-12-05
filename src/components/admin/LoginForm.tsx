"use client";

import { useActionState } from "react";
import type { SignInState } from "@/app/admin/actions";
import styles from "./LoginForm.module.css";

type SignInAction = (prev: SignInState, formData: FormData) => Promise<SignInState>;

export function LoginForm({ action }: { action: SignInAction }) {
  const [state, formAction] = useActionState(action, null);

  return (
    <form action={formAction} className={styles.form}>
      <label className={styles.field}>
        <span>E-mail</span>
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label className={styles.field}>
        <span>Senha</span>
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      {state?.error ? (
        <p role="alert" className={styles.error}>
          {state.error}
        </p>
      ) : null}
      <button type="submit" className="btn btn-primary">
        Entrar
      </button>
    </form>
  );
}
