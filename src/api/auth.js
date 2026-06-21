// src/api/auth.js
const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  'https://zany-space-palm-tree-9rp6qp599prf7qp6-8000.app.github.dev/api';

async function handleResponse(response) {
  const data = await response.json();
  if (!response.ok) {
    if (data.errors) {
      const firstError = Object.values(data.errors)[0][0];
      throw new Error(firstError || data.message || 'Request failed');
    }
    throw new Error(data.message || 'Request failed');
  }
  return data;
}

export const authApi = {
  // Login user
  login: async (credentials) => {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    const data = await handleResponse(response);
    return { user: data.user, token: data.token };
  },

  // Register user
  register: async (userData) => {
    const response = await fetch(`${API_BASE_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });
    return handleResponse(response);
  },

  // Get current user
  me: async (token) => {
    const response = await fetch(`${API_BASE_URL}/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return handleResponse(response);
  },

  // Logout user
  logout: async (token) => {
    const response = await fetch(`${API_BASE_URL}/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    localStorage.removeItem('casake_token');
    return handleResponse(response);
  },
};
