export function validateEmail(email) {
  const emailRegex = /^[\w.-]+@[\w.-]+\.(com|es)$/i;

  if (!email.trim()) {
    return "El email es obligatorio";
  }

  if (!emailRegex.test(email.trim())) {
    return "El email debe ser valido y terminar en .com o .es";
  }

  return "";
}

export function validatePassword(password) {
  if (!password) {
    return "La contraseña es obligatoria";
  }

  if (password.length <= 8) {
    return "La contraseña debe tener mas de 8 caracteres";
  }

  if (!/[A-Z]/.test(password)) {
    return "La contraseña debe incluir al menos una mayuscula";
  }

  if (!/[a-z]/.test(password)) {
    return "La contraseña debe incluir al menos una minuscula";
  }

  return "";
}

export function validateLoginForm({ username, password }) {
  if (!username.trim() || !password) {
    return "Todos los campos son obligatorios";
  }

  return "";
}

export function validateRegisterForm({
  username,
  email,
  password,
  confirmPassword,
}) {
  if (!username.trim() || !email.trim() || !password || !confirmPassword) {
    return "Todos los campos son obligatorios";
  }

  const emailError = validateEmail(email);
  if (emailError) {
    return emailError;
  }

  const passwordError = validatePassword(password);
  if (passwordError) {
    return passwordError;
  }

  if (password !== confirmPassword) {
    return "Las contraseñas no coinciden";
  }

  return "";
}

export function validatePasswordChange({
  oldPassword,
  newPassword,
  confirmPassword,
}) {
  if (!oldPassword || !newPassword || !confirmPassword) {
    return "Todos los campos son obligatorios";
  }

  const passwordError = validatePassword(newPassword);
  if (passwordError) {
    return passwordError;
  }

  if (newPassword !== confirmPassword) {
    return "Las contraseñas no coinciden";
  }

  return "";
}

export function validateChatMessage(content) {
  if (!content.trim()) {
    return "No se puede enviar un mensaje vacio";
  }

  return "";
}
