import { auth, storage } from '../config/firebase.js';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

async function getAuthHeaders() {
  const token = await auth.currentUser?.getIdToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function apiFetch(path, options = {}) {
  const authHeaders = await getAuthHeaders();
  const isFormData = options.body instanceof FormData;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...authHeaders,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: response.statusText }));
    throw new Error(error.message || 'API request failed');
  }

  return response.json();
}

export async function uploadMealImage(uid, dateKey, file) {
  const ext = file.name?.split('.').pop() || 'jpg';
  const filePath = `meals/${uid}/${dateKey}/${Date.now()}.${ext}`;
  const storageRef = ref(storage, filePath);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

export function analyzeMealPhotoApi(file, note) {
  const formData = new FormData();
  formData.append('photo', file);
  if (note) formData.append('note', note);

  return apiFetch('/meals/analyze', {
    method: 'POST',
    body: formData,
  });
}

export function saveMealApi(payload) {
  return apiFetch('/meals', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function deleteMealApi(dateKey, mealId) {
  return apiFetch(`/meals/${dateKey}/${mealId}`, {
    method: 'DELETE',
  });
}

export function getDailyLogApi(dateKey) {
  return apiFetch(`/logs/${dateKey}`);
}

export function updateWaterApi(dateKey, waterMl) {
  return apiFetch(`/logs/${dateKey}/water`, {
    method: 'PATCH',
    body: JSON.stringify({ waterMl }),
  });
}

export function getWeeklySummaryApi(endDate) {
  return apiFetch(`/logs/weekly?endDate=${encodeURIComponent(endDate)}`);
}

export function logWorkoutApi(payload) {
  return apiFetch('/workouts', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function deleteWorkoutApi(dateKey, workoutId) {
  return apiFetch(`/workouts/${dateKey}/${workoutId}`, {
    method: 'DELETE',
  });
}
