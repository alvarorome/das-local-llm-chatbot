import styles from "./styles.module.css";

export default function Card({
  children,
  className = "",
  title,
  subtitle,
}) {
  return (
    <section className={`${styles.card} ${className}`.trim()}>
      {title ? <h2 className={styles.title}>{title}</h2> : null}
      {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
      {children}
    </section>
  );
}
