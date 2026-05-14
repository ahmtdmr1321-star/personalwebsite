export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
export const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || API_URL.replace(/\/api$/, '');

export async function request(path, { token, method = 'GET', body } = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store'
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Unbekannter Fehler.' }));
    throw new Error(error.message || 'Anfrage fehlgeschlagen.');
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const api = {
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  dashboard: (token) => request('/admin/dashboard', { token }),
  users: (token, search = '') => request(`/users?search=${encodeURIComponent(search)}`, { token }),
  updateUserStatus: (token, userId, status) =>
    request(`/users/${userId}/status`, { token, method: 'PATCH', body: { status } }),
  deleteUser: (token, userId) => request(`/users/${userId}`, { token, method: 'DELETE' }),
  drivers: (token) => request('/drivers', { token }),
  saveDriver: (token, payload, driverId) =>
    request(driverId ? `/drivers/${driverId}` : '/drivers', {
      token,
      method: driverId ? 'PUT' : 'POST',
      body: payload
    }),
  rides: (token, search = '') => request(`/rides?search=${encodeURIComponent(search)}`, { token })
};
