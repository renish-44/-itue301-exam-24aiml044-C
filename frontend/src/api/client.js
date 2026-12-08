import axios from 'axios';

// Shared Axios instance configured with the versioned backend base URL
const client = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/v1`,
});

// Attach JWT from localStorage automatically on outgoing requests if available
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default client;
