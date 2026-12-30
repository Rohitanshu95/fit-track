const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const TOKEN_KEY = 'fittrack_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Request failed');
    err.status = res.status;
    err.code = data.code;
    throw err;
  }
  return data;
}

export const api = {
  register: (body) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/auth/me'),

  getProfile: () => request('/profile'),
  updateProfile: (body) =>
    request('/profile', { method: 'PUT', body: JSON.stringify(body) }),

  getDays: (from, to) =>
    request(`/days?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`),
  updateDay: (date, body) =>
    request(`/days/${encodeURIComponent(date)}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  analyzeMeal: (blob, { mealType, note }) => {
    const formData = new FormData();
    formData.append('image', blob, 'meal.jpg');
    formData.append('mealType', mealType);
    if (note) formData.append('note', note);
    return request('/meals/analyze', { method: 'POST', body: formData });
  },
  uploadImage: (blob) => {
    const formData = new FormData();
    formData.append('image', blob, 'meal.jpg');
    return request('/upload', { method: 'POST', body: formData });
  },
  createMeal: (body) =>
    request('/meals', { method: 'POST', body: JSON.stringify(body) }),
  getMeals: (date) => request(`/meals?date=${encodeURIComponent(date)}`),
  deleteMeal: (id) => request(`/meals/${id}`, { method: 'DELETE' }),

  getWorkouts: (date) => request(`/workouts?date=${encodeURIComponent(date)}`),
  createWorkout: (body) =>
    request('/workouts', { method: 'POST', body: JSON.stringify(body) }),
  updateWorkout: (id, body) =>
    request(`/workouts/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteWorkout: (id) => request(`/workouts/${id}`, { method: 'DELETE' }),

  getChat: (date) => request(`/chat?date=${encodeURIComponent(date)}`),
  sendChat: (body) =>
    request('/chat', { method: 'POST', body: JSON.stringify(body) }),
};
