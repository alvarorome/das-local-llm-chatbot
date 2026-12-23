"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/Button/Button";
import Card from "@/components/Card/Card";
import ErrorMessage from "@/components/ErrorMessage/ErrorMessage";
import Input from "@/components/Input/Input";
import Loader from "@/components/Loader/Loader";
import PageTemplate from "@/components/PageTemplate/PageTemplate";
import { getUsage } from "@/services/chats";
import { changePassword, getProfile, updateProfile } from "@/services/user";
import { ROUTES } from "@/utils/routes";
import { isAuthenticated } from "@/utils/storage";
import { validatePasswordChange } from "@/utils/validators";
import styles from "./page.module.css";

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [usage, setUsage] = useState(null);
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [error, setError] = useState("");
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push(ROUTES.login);
      return;
    }

    loadProfile();
  }, [router]);

  async function loadProfile() {
    try {
      setLoading(true);
      setError("");

      const [profileData, usageData] = await Promise.all([getProfile(), getUsage()]);
      setProfile(profileData);
      setUsername(profileData.username);
      setUsage(usageData);
    } catch (loadError) {
      setError(loadError.message || "No se pudo cargar el perfil");
    } finally {
      setLoading(false);
    }
  }

  async function handleProfileSubmit(event) {
    event.preventDefault();

    if (!username.trim()) {
      setError("El nombre de usuario es obligatorio");
      return;
    }

    if (profile && username.trim() === profile.username) {
      setProfileMessage("No hay cambios que guardar");
      return;
    }

    try {
      setSavingProfile(true);
      setError("");
      const updatedProfile = await updateProfile({ username: username.trim() });
      setProfile(updatedProfile);
      setUsername(updatedProfile.username);
      setProfileMessage("Perfil actualizado correctamente");
    } catch (updateError) {
      setError(updateError.message || "No se pudo actualizar el perfil");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();

    const validationError = validatePasswordChange(passwordForm);
    if (validationError) {
      setPasswordMessage(validationError);
      return;
    }

    try {
      setSavingPassword(true);
      setError("");
      await changePassword({
        old_password: passwordForm.oldPassword,
        new_password: passwordForm.newPassword,
      });

      setPasswordMessage("Contraseña actualizada correctamente");
      setPasswordForm({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (passwordError) {
      setPasswordMessage(passwordError.message || "No se pudo cambiar la contraseña");
    } finally {
      setSavingPassword(false);
    }
  }

  if (loading) {
    return (
      <PageTemplate>
        <Loader text="Cargando perfil..." />
      </PageTemplate>
    );
  }

  return (
    <PageTemplate>
      <div className={styles.layout}>
        <Card className={styles.summary}>
          <h1>Tu perfil</h1>
          <p className={styles.detail}>Usuario: {profile?.username}</p>
          <p className={styles.detail}>Email: {profile?.email}</p>
          {usage ? (
            <div className={styles.usage}>
              <p>Mensajes usados: {usage.messages_used}</p>
              <p>Mensajes restantes: {usage.messages_limit - usage.messages_used}</p>
              <p>Reinicio: {new Date(usage.reset_date).toLocaleDateString("es-ES")}</p>
            </div>
          ) : null}
        </Card>

        <div className={styles.forms}>
          <Card title="Cambiar nombre de usuario">
            {error ? <ErrorMessage message={error} /> : null}
            <form className={styles.form} onSubmit={handleProfileSubmit}>
              <Input
                id="username"
                name="username"
                label="Nombre de usuario"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
              />
              <Button type="submit" disabled={savingProfile}>
                {savingProfile ? "Guardando..." : "Guardar cambios"}
              </Button>
            </form>
            {profileMessage ? <p className={styles.message}>{profileMessage}</p> : null}
          </Card>

          <Card title="Cambiar contraseña">
            <form className={styles.form} onSubmit={handlePasswordSubmit}>
              <Input
                id="oldPassword"
                name="oldPassword"
                type="password"
                label="Contraseña actual"
                value={passwordForm.oldPassword}
                onChange={(event) =>
                  setPasswordForm((prev) => ({
                    ...prev,
                    oldPassword: event.target.value,
                  }))
                }
              />
              <Input
                id="newPassword"
                name="newPassword"
                type="password"
                label="Nueva contraseña"
                value={passwordForm.newPassword}
                onChange={(event) =>
                  setPasswordForm((prev) => ({
                    ...prev,
                    newPassword: event.target.value,
                  }))
                }
              />
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                label="Confirmar nueva contraseña"
                value={passwordForm.confirmPassword}
                onChange={(event) =>
                  setPasswordForm((prev) => ({
                    ...prev,
                    confirmPassword: event.target.value,
                  }))
                }
              />
              <Button type="submit" disabled={savingPassword}>
                {savingPassword ? "Actualizando..." : "Actualizar contraseña"}
              </Button>
            </form>
            {passwordMessage ? <p className={styles.message}>{passwordMessage}</p> : null}
          </Card>
        </div>
      </div>
    </PageTemplate>
  );
}
