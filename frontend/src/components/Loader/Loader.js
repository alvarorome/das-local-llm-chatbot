import styles from "./styles.module.css";

export default function Loader({ text = "Cargando..." }) {
  return (
    <div className={styles.loader}>
      <span className={styles.spinner} />
      <p>{text}</p>
    </div>
  );
}
