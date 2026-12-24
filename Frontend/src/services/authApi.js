// authApi.js: Authentication API helpers (dev login and current user). Written by Arun.

import { apiGet, apiPost } from './api';

export async function devLogin(email) {
  return apiPost('/auth/dev-login', { email });
}

export async function fetchMe() {
  return apiGet('/auth/me');
}
