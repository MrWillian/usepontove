import { LoginForm } from "@/components/admin/LoginForm";
import { signIn } from "../actions";
import styles from "./page.module.css";

export default function LoginPage() {
  return (
    <section className={styles.section}>
      <h1>Área da artesã</h1>
      <LoginForm action={signIn} />
    </section>
  );
}
