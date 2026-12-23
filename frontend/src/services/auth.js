import {
  clearAuthStorage,
  getAccessToken,
  getRefreshToken,
  saveAuthTokens,
} from "@/utils/storage";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function buildUrl(endpoint) {
  return `${API_URL}${endpoint}`;
}

async function parseResponse(response) {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function getErrorMessage(data, fallbackMessage) {
  if (!data) {
    return fallbackMessage;
  }

  if (typeof data === "string") {
    const normalized = data.trim().toLowerCase();

    if (
      normalized.startsWith("<!doctype html") ||
      normalized.startsWith("<html") ||
      normalized.includes("<body")
    ) {
      return fallbackMessage;
    }

    return data;
  }

  if (data.detail) {
    return data.detail;
  }

  const firstValue = Object.values(data)[0];

  if (Array.isArray(firstValue)) {
    return firstValue[0];
  }

  if (typeof firstValue === "string") {
    return firstValue;
  }

  return fallbackMessage;
}

async function baseRequest(endpoint, options = {}) {
  const response = await fetch(buildUrl(endpoint), {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  const data = await parseResponse(response);

  return { response, data };
}

export async function request(endpoint, options = {}, fallbackMessage = "Error en la peticion") {
  const { response, data } = await baseRequest(endpoint, options);

  if (!response.ok) {
    throw new Error(getErrorMessage(data, fallbackMessage));
  }

  return data;
}

export async function refreshAccessToken() {
  const refresh = getRefreshToken();

  if (!refresh) {
    clearAuthStorage();
    throw new Error("La sesion ha expirado");
  }

  const data = await request(
    "/api/auth/refresh/",
    {
      method: "POST",
      body: JSON.stringify({ refresh }),
    },
    "No se pudo refrescar la sesion"
  );

  saveAuthTokens({ access: data.access, refresh });
  return data.access;
}

export async function authorizedRequest(
  endpoint,
  options = {},
  fallbackMessage = "Operacion no autorizada"
) {
  let access = getAccessToken();

  const runRequest = async (token) =>
    baseRequest(endpoint, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
    });

  let { response, data } = await runRequest(access);

  if (response.status === 401) {
    access = await refreshAccessToken();
    ({ response, data } = await runRequest(access));
  }

  if (!response.ok) {
    if (response.status === 401) {
      clearAuthStorage();
    }

    throw new Error(getErrorMessage(data, fallbackMessage));
  }

  return data;
}

export async function loginUser(credentials) {
  const data = await request(
    "/api/auth/login/",
    {
      method: "POST",
      body: JSON.stringify(credentials),
    },
    "Usuario o contraseña incorrectos"
  );

  saveAuthTokens(data);
  return data;
}

export async function registerUser(payload) {
  const data = await request(
    "/api/users/register/",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    "No se pudo completar el registro"
  );

  saveAuthTokens(data);
  return data;
}

export async function logoutUser() {
  const refresh = getRefreshToken();

  try {
    if (refresh) {
      await authorizedRequest(
        "/api/users/logout/",
        {
          method: "POST",
          body: JSON.stringify({ refresh }),
        },
        "No se pudo cerrar la sesion"
      );
    }
  } finally {
    clearAuthStorage();
  }
}
