const API_URL = 'http://142.93.180.190:3333';

export function apiFetch(
  input: RequestInfo | URL,
  init: RequestInit = {},
) {
  return fetch(
    `${API_URL}${input}`,
    {
      ...init,
      credentials: 'include',
    },
  );
}