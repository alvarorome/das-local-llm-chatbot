"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Footer from "@/components/Footer/Footer";
import Header from "@/components/Header/Header";
import ErrorMessage from "@/components/ErrorMessage/ErrorMessage";
import { loginUser } from "@/services/auth";
import { ROUTES } from "@/utils/routes";
import { validateLoginForm } from "@/utils/validators";
import styles from "./page.module.css";

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const validationError = validateLoginForm(formData);
    if (validationError) {
      setMessage(validationError);
      setIsError(true);
      return;
    }

    try {
      setIsSubmitting(true);
      setMessage("");
      await loginUser({
        username: formData.username.trim(),
        password: formData.password,
      });
      setMessage("Login correcto");
      setIsError(false);

      setTimeout(() => {
        router.push(ROUTES.chats);
      }, 1000);
    } catch (error) {
      setMessage(error.message || "No se pudo conectar con el backend");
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
          <h1>Iniciar sesion</h1>
          <p className={styles.subtitle}>Accede con tu usuario y contrasena</p>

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

            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Entrando..." : "Entrar"}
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
            ¿No tienes cuenta? <Link href={ROUTES.register}>Crear cuenta</Link>
          </p>
        </article>
      </main>

      <Footer />
    </div>
  );
}
