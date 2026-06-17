import api from './api';

const USER_KEY = 'bookkspayfun_user';
const TOKEN_KEY = 'bookkspayfun_token';

export function getStoredUser() {
  try {
    return JSON.parse(sessionStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export function getAuthToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function saveAuth(user, token) {
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  if (token) sessionStorage.setItem(TOKEN_KEY, token);
}

export function clearUser() {
  sessionStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
}

export async function registro(data) {
  return api.post('/auth/registro.php', data);
}

export async function login(credentials) {
  const response = await api.post('/auth/login.php', credentials);
  if (response.user) saveAuth(response.user, response.token);
  return response;
}

export async function logout() {
  try {
    await api.post('/auth/logout.php');
  } finally {
    clearUser();
  }
}

export async function perfil() {
  const response = await api.get('/auth/perfil.php');
  if (response.user) saveAuth(response.user, response.token || getAuthToken());
  return response;
}
