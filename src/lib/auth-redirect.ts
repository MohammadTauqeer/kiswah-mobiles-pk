/**
 * Sanitizes an internal redirect query parameter so only safe relative
 * application paths (e.g., "/checkout", "/account") are accepted.
 */
export function sanitizeRedirectPath(
  rawRedirect: string | null | undefined,
): string | null {
  if (!rawRedirect) {
    return null;
  }

  const trimmed = rawRedirect.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\")
  ) {
    return null;
  }

  return trimmed;
}

export function isCheckoutRedirectPath(
  redirectPath: string | null | undefined,
): boolean {
  if (!redirectPath) {
    return false;
  }
  return redirectPath === "/checkout" || redirectPath.startsWith("/checkout?");
}
