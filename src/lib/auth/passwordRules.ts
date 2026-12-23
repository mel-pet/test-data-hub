// Password rules for Sign up (AUTH-4). Log in does not check them,
// so accounts made before these rules can still log in.
// A symbol is anything but a letter of any alphabet, a digit or a space: "ї" is a letter.
export const PASSWORD_RULES = [
  { id: "length", label: "At least 6 characters", test: (p: string) => p.length >= 6 },
  { id: "upper", label: "One uppercase letter (A–Z)", test: (p: string) => /[A-Z]/.test(p) },
  { id: "digit", label: "One digit (0–9)", test: (p: string) => /[0-9]/.test(p) },
  { id: "symbol", label: "One symbol (e.g. ! @ # $ %)", test: (p: string) => /[^\p{L}\p{M}\p{N}\s]/u.test(p) },
] as const;

export function isPasswordValid(password: string) {
  return PASSWORD_RULES.every((rule) => rule.test(password));
}
