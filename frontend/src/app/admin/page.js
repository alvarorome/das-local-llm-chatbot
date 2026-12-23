"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/Button/Button";
import Card from "@/components/Card/Card";
import ErrorMessage from "@/components/ErrorMessage/ErrorMessage";
import Input from "@/components/Input/Input";
import Loader from "@/components/Loader/Loader";
import PageTemplate from "@/components/PageTemplate/PageTemplate";
import {
  getAdminUsers,
  resetAdminUserUsage,
  updateAdminUser,
  updateAdminUserPassword,
} from "@/services/admin";
import { ROUTES } from "@/utils/routes";
import { isAuthenticated } from "@/utils/storage";
import styles from "./page.module.css";

function formatResetDate(value) {
  if (!value) {
    return "Sin fecha";
  }

  try {
    return new Intl.DateTimeFormat("es-ES", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

export default function AdminPage() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [forms, setForms] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeAction, setActiveAction] = useState("");
  const [feedback, setFeedback] = useState("");

  function syncForms(nextUsers) {
    setForms((currentForms) => {
      const nextForms = {};

      nextUsers.forEach((user) => {
        nextForms[user.id] = {
          email: currentForms[user.id]?.email ?? user.email ?? "",
          password: currentForms[user.id]?.password ?? "",
        };
      });

      return nextForms;
    });
  }

  const loadUsers = useEffectEvent(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getAdminUsers();
      const nextUsers = Array.isArray(data)
        ? data
        : Array.isArray(data?.results)
          ? data.results
          : [];
      setUsers(nextUsers);
      syncForms(nextUsers);
    } catch (loadError) {
      setError(
        loadError.message ||
          "Esta ampliacion depende de un endpoint de administrador que no esta disponible"
      );
    } finally {
      setLoading(false);
    }
  });

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push(ROUTES.login);
      return;
    }

    queueMicrotask(() => {
      loadUsers();
    });
  }, [router]);

  function handleFieldChange(userId, field, value) {
    setForms((currentForms) => ({
      ...currentForms,
      [userId]: {
        ...currentForms[userId],
        [field]: value,
      },
    }));
  }

  function updateUserInState(updatedUser) {
    setUsers((currentUsers) => {
      const nextUsers = currentUsers.map((user) =>
        user.id === updatedUser.id ? updatedUser : user
      );
      syncForms(nextUsers);
      return nextUsers;
    });
  }

  async function handleEmailSubmit(userId) {
    const form = forms[userId];

    try {
      setActiveAction(`email-${userId}`);
      setFeedback("");
      setError("");
      const updatedUser = await updateAdminUser(userId, { email: form.email });
      updateUserInState(updatedUser);
      setFeedback("Email actualizado correctamente.");
    } catch (actionError) {
      setError(actionError.message || "No se pudo actualizar el email.");
    } finally {
      setActiveAction("");
    }
  }

  async function handlePasswordSubmit(userId) {
    const form = forms[userId];

    try {
      setActiveAction(`password-${userId}`);
      setFeedback("");
      setError("");
      await updateAdminUserPassword(userId, {
        new_password: form.password,
      });
      setForms((currentForms) => ({
        ...currentForms,
        [userId]: {
          ...currentForms[userId],
          password: "",
        },
      }));
      setFeedback("Contrasena actualizada correctamente.");
    } catch (actionError) {
      setError(
        actionError.message || "No se pudo actualizar la contrasena."
      );
    } finally {
      setActiveAction("");
    }
  }

  async function handleUsageReset(userId) {
    try {
      setActiveAction(`reset-${userId}`);
      setFeedback("");
      setError("");
      const updatedUser = await resetAdminUserUsage(userId);
      updateUserInState(updatedUser);
      setFeedback("Recarga manual aplicada correctamente.");
    } catch (actionError) {
      setError(
        actionError.message || "No se pudo reiniciar el contador de mensajes."
      );
    } finally {
      setActiveAction("");
    }
  }

  return (
    <PageTemplate>
      <Card
        title="Panel de administrador"
        subtitle="Consulta usuarios, modifica email y contrasena y fuerza la recarga manual del cupo"
      >
        {loading ? <Loader text="Cargando panel..." /> : null}
        {error ? <ErrorMessage message={error} /> : null}
        {feedback ? <p className={styles.feedback}>{feedback}</p> : null}

        {!loading && !error ? (
          <div className={styles.list}>
            {users.length === 0 ? (
              <p className={styles.emptyState}>
                No hay usuarios para mostrar todavia.
              </p>
            ) : null}
            {users.map((user) => {
              const form = forms[user.id] || { email: user.email, password: "" };

              return (
                <article key={user.id} className={styles.userCard}>
                  <div className={styles.summary}>
                    <div>
                      <span className={styles.label}>ID</span>
                      <strong>{user.id}</strong>
                    </div>
                    <div>
                      <span className={styles.label}>Usuario</span>
                      <strong>{user.username}</strong>
                    </div>
                    <div>
                      <span className={styles.label}>Rol</span>
                      <strong>{user.is_staff ? "Administrador" : "Usuario"}</strong>
                    </div>
                    <div>
                      <span className={styles.label}>Mensajes</span>
                      <strong>
                        {user.messages_used}/{user.messages_limit}
                      </strong>
                    </div>
                    <div>
                      <span className={styles.label}>Proxima recarga</span>
                      <strong>{formatResetDate(user.reset_date)}</strong>
                    </div>
                  </div>

                  <div className={styles.actions}>
                    <div className={styles.block}>
                      <Input
                        id={`email-${user.id}`}
                        label="Email"
                        type="email"
                        value={form.email}
                        onChange={(event) =>
                          handleFieldChange(user.id, "email", event.target.value)
                        }
                      />
                      <Button
                        onClick={() => handleEmailSubmit(user.id)}
                        disabled={activeAction === `email-${user.id}`}
                      >
                        Guardar email
                      </Button>
                    </div>

                    <div className={styles.block}>
                      <Input
                        id={`password-${user.id}`}
                        label="Nueva contrasena"
                        type="password"
                        placeholder="Minimo 9 caracteres, mayuscula y minuscula"
                        value={form.password}
                        onChange={(event) =>
                          handleFieldChange(
                            user.id,
                            "password",
                            event.target.value
                          )
                        }
                      />
                      <Button
                        variant="secondary"
                        onClick={() => handlePasswordSubmit(user.id)}
                        disabled={activeAction === `password-${user.id}`}
                      >
                        Cambiar contrasena
                      </Button>
                    </div>

                    <div className={styles.block}>
                      <p className={styles.helpText}>
                        Reinicia los mensajes consumidos y mueve la proxima fecha
                        de recarga 30 dias hacia adelante.
                      </p>
                      <Button
                        variant="danger"
                        onClick={() => handleUsageReset(user.id)}
                        disabled={activeAction === `reset-${user.id}`}
                      >
                        Forzar recarga manual
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : null}
      </Card>
    </PageTemplate>
  );
}
