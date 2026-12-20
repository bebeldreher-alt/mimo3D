export const LOCAL_SESSION_CHANGE = "mimo3d-local-session-change";

export function readLocalSession<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function writeLocalSession<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event(LOCAL_SESSION_CHANGE));
}

export function removeLocalSession(key: string) {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(key);
  window.dispatchEvent(new Event(LOCAL_SESSION_CHANGE));
}

export function subscribeLocalSession(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(LOCAL_SESSION_CHANGE, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(LOCAL_SESSION_CHANGE, listener);
    window.removeEventListener("storage", listener);
  };
}
