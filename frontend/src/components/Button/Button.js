"use client";

import styles from "./styles.module.css";

export default function Button({
  children,
  type = "button",
  variant = "primary",
  fullWidth = false,
  className = "",
  ...props
}) {
  return (
    <button
      type={type}
      className={[
        styles.button,
        styles[variant] || styles.primary,
        fullWidth ? styles.fullWidth : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
    </button>
  );
}
