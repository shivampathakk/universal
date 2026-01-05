export const passwordRules = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{8,}$/;

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

export function isCustomId(id) {
  return String(id).startsWith('c_');
}
