import axios from 'axios';

export const BACKEND_ORIGIN =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

// In Vite dev mode, proxy '/api' to VITE_API_BASE_URL so CORS is never blocked.
// In production builds, call VITE_API_BASE_URL directly unless overridden.
const baseURL = import.meta.env.DEV ? '' : BACKEND_ORIGIN;

const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Track in-flight GET requests to avoid duplicate concurrent API calls
const inflightGets = new Map();

export function dedupedGet(url, config = {}) {
  const key = `${url}::${JSON.stringify(config.params || {})}`;
  if (inflightGets.has(key)) {
    return inflightGets.get(key);
  }
  const promise = api
    .get(url, config)
    .then((res) => res.data)
    .finally(() => {
      inflightGets.delete(key);
    });
  inflightGets.set(key, promise);
  return promise;
}

export function extractApiErrorMessage(error) {
  if (!error) return 'An unexpected error occurred.';

  if (!error.response) {
    return `Cannot connect to Spring Boot backend at ${BACKEND_ORIGIN}. Ensure the server is running on port 8080.`;
  }

  const { status, data } = error.response;

  if (status === 400) {
    if (data?.errors && typeof data.errors === 'object') {
      const details = Object.entries(data.errors)
        .map(([field, msg]) => `${field}: ${msg}`)
        .join(', ');
      return details || data.message || 'Validation failed (HTTP 400).';
    }
    return data?.message || 'Invalid request payload (HTTP 400).';
  }

  if (status === 404) {
    return data?.message || 'Requested resource was not found (HTTP 404).';
  }

  if (status === 405) {
    return `HTTP method not allowed for this endpoint (HTTP 405).`;
  }

  if (status >= 500) {
    return data?.message || 'Internal server error in Spring Boot backend (HTTP 500).';
  }

  return data?.message || error.message || `Request failed with status ${status}.`;
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    error.userMessage = extractApiErrorMessage(error);
    return Promise.reject(error);
  }
);

export default api;
