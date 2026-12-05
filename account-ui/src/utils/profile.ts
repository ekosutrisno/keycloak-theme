/** The ID token claims the header uses for the signed-in user. */
export type TokenProfile = {
  given_name?: string;
  family_name?: string;
  name?: string;
  preferred_username?: string;
  email?: string;
  picture?: string;
};

/** "Given Family", else the name claim, else the username, else "". */
export function displayName(profile: TokenProfile): string {
  return (
    [profile.given_name, profile.family_name].filter(Boolean).join(" ").trim() ||
    profile.name?.trim() ||
    profile.preferred_username?.trim() ||
    ""
  );
}

/** Up to two initials for an avatar ("Ada Lovelace" -> "AL"); "?" when there is no name. */
export function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => Array.from(part)[0]?.toUpperCase() ?? "")
      .join("") || "?"
  );
}
