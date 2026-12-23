import Link from "next/link";
import Card from "@/components/Card/Card";
import PageTemplate from "@/components/PageTemplate/PageTemplate";
import { ROUTES } from "@/utils/routes";
import styles from "./page.module.css";

export default function Home() {
  return (
    <PageTemplate>
      <section className={styles.hero}>
        <Card className={styles.card}>
          <span className={styles.eyebrow}>Practica 3 - DAS</span>
          <h1>CHATBOT APP</h1>
          <p>
            Esta aplicacion conecta el frontend de Next.js con el backend REST
            para crear chats, recuperar conversaciones y gestionar tu cuenta.
          </p>

          <div className={styles.actions}>
            <Link href={ROUTES.login} className={styles.primary}>
              Iniciar sesion
            </Link>
            <Link href={ROUTES.register} className={styles.secondary}>
              Crear cuenta
            </Link>
          </div>
        </Card>
      </section>
    </PageTemplate>
  );
}
