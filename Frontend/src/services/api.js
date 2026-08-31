import axios from 'axios';

/**
 * Axios instance for the ClubZone backend.
 *
 * Auth is a httpOnly `jwt` cookie, so every request must send credentials —
 * there is no bearer token to attach on the client.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
