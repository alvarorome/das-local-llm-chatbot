import styles from "./styles.module.css";

export default function Input({
  label,
  error,
  className = "",
  as = "input",
  ...props
}) {
  const Component = as;

  return (
    <div className={`${styles.group} ${className}`.trim()}>
      {label ? <label htmlFor={props.id}>{label}</label> : null}
      <Component className={styles.control} {...props} />
      {error ? <span className={styles.error}>{error}</span> : null}
    </div>
  );
}
