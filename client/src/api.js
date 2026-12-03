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
