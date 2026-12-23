import { authorizedRequest } from "@/services/auth";

export async function getAdminUsers() {
  try {
    return await authorizedRequest(
      "/api/admin/users/",
      {},
      "No se pudo cargar la lista de usuarios"
    );
  } catch (error) {
    throw new Error(
      error.message ||
        "El backend actual no expone un endpoint de administrador"
    );
  }
}

export function updateAdminUser(userId, payload) {
  return authorizedRequest(
    `/api/users/admin/${userId}/`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
    "No se pudo actualizar el usuario"
  );
}

export function updateAdminUserPassword(userId, payload) {
  return authorizedRequest(
    `/api/users/admin/${userId}/password/`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
    "No se pudo actualizar la contraseña"
  );
}

export function resetAdminUserUsage(userId) {
  return authorizedRequest(
    `/api/users/admin/${userId}/reset-usage/`,
    {
      method: "POST",
    },
    "No se pudo reiniciar el contador de mensajes"
  );
}
