import styles from "./styles.module.css";

export default function MessageBubble({ message }) {
  const isUser = message.role === "user";

  return (
    <article
      className={`${styles.message} ${isUser ? styles.user : styles.system}`.trim()}
    >
      <span className={styles.role}>{isUser ? "Tu" : "LLM"}</span>
      <p>{message.content}</p>
    </article>
  );
}
