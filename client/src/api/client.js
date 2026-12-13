const TOKEN_KEY = 'eventpulse_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`/api${path}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return data;
}

export const authApi = {
  register: (payload) =>
    apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => apiRequest('/auth/me')
};

export const eventsApi = {
  listUpcoming: () => apiRequest('/events'),
  getById: (id) => apiRequest(`/events/${id}`),
  search: (params) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value).trim() !== '') {
        query.set(key, String(value).trim());
      }
    });
    const qs = query.toString();
    return apiRequest(qs ? `/events/search?${qs}` : '/events');
  },
  create: (payload) =>
    apiRequest('/events', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) =>
    apiRequest(`/events/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (id) =>
    apiRequest(`/events/${id}`, { method: 'DELETE' }),
  book: (id, tickets) =>
    apiRequest(`/events/${id}/book`, { method: 'POST', body: JSON.stringify({ tickets }) }),
  addSeats: (id, seats) =>
    apiRequest(`/events/${id}/add-seats`, { method: 'POST', body: JSON.stringify({ seats }) }),
  addComment: (id, payload) =>
    apiRequest(`/events/${id}/comments`, { method: 'POST', body: JSON.stringify(payload) }),
  deleteComment: (eventId, commentId) =>
    apiRequest(`/events/${eventId}/comments/${commentId}`, { method: 'DELETE' })
};

export const bookingsApi = {
  myBookings: () => apiRequest('/bookings/me'),
  getById: (id) => apiRequest(`/bookings/${id}`),
  analytics: () => apiRequest('/bookings/analytics'),
  cancel: (id) => apiRequest(`/bookings/${id}/cancel`, { method: 'POST' })
};
