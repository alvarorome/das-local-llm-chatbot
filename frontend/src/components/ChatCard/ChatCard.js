"use client";

import Button from "@/components/Button/Button";
import styles from "./styles.module.css";

export default function ChatCard({ chat, onOpen, onDelete }) {
  return (
    <article className={styles.card}>
      <div>
        <h3 className={styles.title}>{chat.title}</h3>
        <p className={styles.meta}>
          Creado el {new Date(chat.created_at).toLocaleString("es-ES")}
        </p>
      </div>

      <div className={styles.actions}>
        <Button variant="secondary" onClick={() => onOpen(chat.id)}>
          Abrir
        </Button>
        <Button variant="danger" onClick={() => onDelete(chat.id)}>
          Borrar
        </Button>
      </div>
    </article>
  );
}
