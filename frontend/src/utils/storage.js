const ACCESS_KEY = "access";
const REFRESH_KEY = "refresh";

function isBrowser() {
  return typeof window !== "undefined";
}

export function saveAuthTokens({ access, refresh }) {
  if (!isBrowser()) {
    return;
  }

  if (access) {
    window.localStorage.setItem(ACCESS_KEY, access);
  }

  if (refresh) {
    window.localStorage.setItem(REFRESH_KEY, refresh);
  }
}

export function getAccessToken() {
  if (!isBrowser()) {
    return "";
  }

  return window.localStorage.getItem(ACCESS_KEY) ?? "";
}

export function getRefreshToken() {
  if (!isBrowser()) {
    return "";
  }

  return window.localStorage.getItem(REFRESH_KEY) ?? "";
}

export function clearAuthStorage() {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.removeItem(ACCESS_KEY);
  window.localStorage.removeItem(REFRESH_KEY);
}

export function isAuthenticated() {
  return Boolean(getAccessToken());
}
