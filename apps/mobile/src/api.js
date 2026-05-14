import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra || {};
export const API_URL = process.env.EXPO_PUBLIC_API_URL || extra.apiUrl || 'http://localhost:4000/api';
export const SOCKET_URL =
  process.env.EXPO_PUBLIC_SOCKET_URL || extra.socketUrl || API_URL.replace(/\/api$/, '');

async function request(path, { method = 'GET', token, body } = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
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
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  createRide: (payload, token) => request('/rides', { method: 'POST', body: payload, token }),
  incomingRides: (token) => request('/rides/incoming', { token }),
  myRides: (token) => request('/rides', { token }),
  updateRideStatus: (rideId, status, token) =>
    request(`/rides/${rideId}/status`, { method: 'PATCH', token, body: { status } }),
  autocomplete: (input) => request(`/maps/autocomplete?input=${encodeURIComponent(input)}`),
  place: (placeId) => request(`/maps/place/${placeId}`),
  distance: (origin, destination) =>
    request(`/maps/distance?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`)
};
