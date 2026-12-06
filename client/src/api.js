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

// Turns a phone's image_url from the database into an address the browser can load.
// The database stores paths like "images/pixel-9.jpg" (files in client/public/images).
// A leading "/" is added so the path works from any page, e.g. /phone/5, not just the home page.
// Full web addresses (https://...) are used as they are.
export function phoneImageSrc(imageUrl) {
  if (!imageUrl) return null;
  if (/^https?:\/\//i.test(imageUrl)) return imageUrl;
  return `/${imageUrl.replace(/^\/+/, "")}`;
}

// Formats a price in euro, or "No offers" if there isn't one.
export function formatPrice(price) {
  return price == null
    ? "No offers"
    : `€${price.toLocaleString("en-IE", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}
