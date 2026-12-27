export const DAILY_REGISTRATION_LIMIT = 30

export function normalizeStudentAlias(raw: string) {
  const alias = raw.normalize('NFKC').trim()
  return /^[\p{L}\p{N}][\p{L}\p{N} ._'-]{1,31}$/u.test(alias) ? alias : null
}

export function registrationEnabled(value: string | undefined) {
  return value !== 'false'
}
