import { tokenPattern } from "./cards";

const handoff = "momentitos:recovery";

export function openManagement(token: string, code: string) {
  if (!tokenPattern.test(token) || !tokenPattern.test(code)) throw Error("Respuesta inválida");
  try {
    // Only for the transition between documents. Never add a recovery code to a URL.
    sessionStorage.setItem(handoff, JSON.stringify({ token, code }));
  } catch {
    // Storage can be blocked. The sender can issue a replacement on the management page.
  }
  window.location.replace("/tarjeta/#" + token);
}

export function takeCode(token: string): string {
  try {
    const raw = sessionStorage.getItem(handoff);
    sessionStorage.removeItem(handoff);
    if (raw) {
      const item = JSON.parse(raw);
      if (item?.token === token && tokenPattern.test(item.code)) return item.code;
    }
  } catch { /* No handoff */ }
  return "";
}
