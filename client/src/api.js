// All talking to the server happens in this file, so components stay simple.

/**
 * Sends the user's answers to the server and returns the calculation result.
 * Throws an Error (with a readable message) if something goes wrong.
 */
export async function calculate({ mode, amount, systemType }) {
  const response = await fetch('/api/calculate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode, amount, systemType }),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// ---------- Admin ----------
// The admin password travels in the x-admin-password header on every call.
// (It is held in React memory only; see pages/Admin.jsx.)

async function adminRequest(password, path, options = {}) {
  const response = await fetch(`/api/admin${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', 'x-admin-password': password },
  })
  const data = await response.json()
  if (!response.ok) {
    const error = new Error(data.error || 'Request failed')
    error.status = response.status // lets the page tell "wrong password" (401) from other errors
    throw error
  }
  return data
}

/** Returns every assumption row. Also used to check the password is right. */
export const fetchAssumptions = (password) => adminRequest(password, '/assumptions')

/** Changes one assumption's value. */
export const saveAssumption = (password, key, value) =>
  adminRequest(password, `/assumptions/${key}`, { method: 'PUT', body: JSON.stringify({ value }) })
