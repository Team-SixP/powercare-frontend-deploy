const API = 'https://powercare-api.onrender.com/api/v1';

let refreshing = null;

// The login token lasts 15 minutes. This gets a new one.
const getNewToken = async () => {
  const response = await fetch(`${API}/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
  });

  if (response.status === 401) return null;

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result?.error?.message || 'Unable to renew your login.');
  }

  localStorage.setItem('powercareToken', result.data.accessToken);
  return result.data.accessToken;
};

// Use this instead of fetch on staff pages.
// Example: authFetch('/incidents')
export const authFetch = async (path, options = {}) => {
  const send = (token) =>
    fetch(`${API}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

  const token = localStorage.getItem('powercareToken');
  const response = await send(token);

  if (response.status !== 401) return response;

  // Another request may have already renewed the token
  let newToken = localStorage.getItem('powercareToken');

  if (newToken === token) {
    // Only one refresh at a time, or the backend logs the user out
    if (!refreshing) {
      refreshing = getNewToken().finally(() => {
        refreshing = null;
      });
    }

    newToken = await refreshing;
  }

  if (!newToken) {
    localStorage.removeItem('powercareToken');
    localStorage.removeItem('powercareUser');
    window.location.href = '/login';
    throw new Error('Your session has ended. Please log in again.');
  }

  return send(newToken);
};

export const logout = async () => {
  try {
    await fetch(`${API}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
  } catch {
    // Still log out on this device if the network fails
  }

  localStorage.removeItem('powercareToken');
  localStorage.removeItem('powercareUser');
};
