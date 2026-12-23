"use client";

import { useState } from "react";
import Button from "@/components/Button/Button";
import { validateChatMessage } from "@/utils/validators";
import styles from "./styles.module.css";

export default function ChatInput({ onSend, disabled = false }) {
  const [content, setContent] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    const validationError = validateChatMessage(content);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    await onSend(content.trim());
    setContent("");
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <textarea
        className={styles.input}
        placeholder="Escribe tu mensaje..."
        value={content}
        onChange={(event) => setContent(event.target.value)}
        rows={3}
        disabled={disabled}
      />
      <div className={styles.footer}>
        <span className={styles.error}>{error}</span>
        <Button type="submit" disabled={disabled}>
          Enviar
        </Button>
      </div>
    </form>
  );
}
