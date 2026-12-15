export function matchesAdminSecret(expected: string | undefined, actual: string | null) {
  if (!expected || !actual || expected.length !== actual.length) return false;
  let mismatch = 0;
  for (let i = 0; i < expected.length; i++)
    mismatch |= expected.charCodeAt(i) ^ actual.charCodeAt(i);
  return mismatch === 0;
}

/** Privileged operations and credential attempts never share a quota. */
export type AdminAdmission = "verified" | "attempt";
