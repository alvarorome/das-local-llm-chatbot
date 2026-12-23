import { authorizedRequest } from "@/services/auth";

export function getProfile() {
  return authorizedRequest("/api/users/profile", {}, "No se pudo cargar el perfil");
}

export function updateProfile(payload) {
  return authorizedRequest(
    "/api/users/profile",
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
    "No se pudo actualizar el perfil"
  );
}

export function changePassword(payload) {
  return authorizedRequest(
    "/api/users/profile/password",
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
    "No se pudo cambiar la contraseña"
  );
}
