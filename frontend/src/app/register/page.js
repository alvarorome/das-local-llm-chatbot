"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Footer from "@/components/Footer/Footer";
import Header from "@/components/Header/Header";
import ErrorMessage from "@/components/ErrorMessage/ErrorMessage";
import { registerUser } from "@/services/auth";
import { ROUTES } from "@/utils/routes";
import { validateRegisterForm } from "@/utils/validators";
import styles from "./page.module.css";

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const validationError = validateRegisterForm(formData);
    if (validationError) {
      setMessage(validationError);
      setIsError(true);
      return;
    }

    try {
      setIsSubmitting(true);
      setMessage("");

      await registerUser({
        username: formData.username.trim(),
        email: formData.email.trim(),
        password: formData.password,
        password2: formData.confirmPassword,
      });

      setMessage("Usuario registrado correctamente");
      setIsError(false);

      setTimeout(() => {
        router.push(ROUTES.chats);
      }, 1000);
    } catch (error) {
      setMessage(error.message || "No se pudo completar el registro");
      setIsError(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className={styles.page}>
      <Header />

      <main className={styles.container}>
        <article className={styles.card}>
          <h1>Registrarse</h1>
          <p className={styles.subtitle}>
            Introduzca sus datos para registrarte
          </p>

          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.formGroup}>
              <label htmlFor="username">Nombre de usuario</label>
              <input
                id="username"
                name="username"
                type="text"
                placeholder="Introduzca su nombre de usuario"
                value={formData.username}
                onChange={handleChange}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="ejemplo@correo.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="password">Contrasena</label>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="Introduzca su contrasena"
                value={formData.password}
                onChange={handleChange}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="confirmPassword">Confirmacion de contrasena</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Repita su contrasena"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
            </div>

            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Registrando..." : "Registrarse"}
            </button>

            {message ? (
              isError ? (
                <ErrorMessage message={message} />
              ) : (
                <p className={styles.successMessage}>{message}</p>
              )
            ) : null}
          </form>

          <p className={styles.linkText}>
            ¿Ya tienes cuenta? <Link href={ROUTES.login}>Ir al login</Link>
          </p>
        </article>
      </main>

      <Footer />
    </div>
  );
}
