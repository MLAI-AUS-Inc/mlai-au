// Only these role-gated screens still need the event sign-in flow.
export function isKindnessManagementPath(path: string | null) {
  return /^\/kindness\/app\/(?:organisers(?:\/(?:schedule|judging|teams\.csv))?|judging)\/?$/i.test(path?.split("?")[0] ?? "");
}
