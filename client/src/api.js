// Small helper for talking to the Express API.
// "/api/..." goes through the Vite proxy to Express during development, and is
// served by Express directly with `npm start`. The browser sends the session
// cookie automatically because the website and the API share one address.
//
// Returns { ok, status, data }. Throws only if the server can't be reached at all.
export async function api(path, { method = "GET", body } = {}) {
  const response = await fetch(`/api${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    credentials: "same-origin",
  });
  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, data };
}

// Formats a price in euro, or "No offers" if there isn't one.
export function formatPrice(price) {
  return price == null
    ? "No offers"
    : `€${price.toLocaleString("en-IE", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}
