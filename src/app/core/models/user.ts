export interface User {
  username: string;
}

/**
 * User record persisted in localStorage for the demo authentication layer.
 * Passwords are stored as salted PBKDF2 hashes, never as plain text.
 */
export interface StoredUser extends User {
  passwordHash: string;
  salt: string;
}

export type AuthResult = { ok: true } | { ok: false; error: string };
