// The signed-in visitor's credentials, kept for this browser tab only.
const KEY = "site-access";
let memory = "";

export function accessHeader(): Record<string, string> {
  let value = memory;
  try {
    value = sessionStorage.getItem(KEY) ?? memory;
  } catch {
    /* storage blocked: keep it in memory for this page view */
  }
  return value ? { "X-Site-Access": value } : {};
}

export function saveAccess(username: string, password: string): void {
  const bytes = new TextEncoder().encode(`${username}:${password}`);
  memory = btoa(String.fromCharCode(...bytes));
  try {
    sessionStorage.setItem(KEY, memory);
  } catch {
    /* ignore */
  }
}
