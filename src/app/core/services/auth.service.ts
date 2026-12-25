import { Injectable, computed, signal } from '@angular/core';
import { AuthResult, StoredUser, User } from '../models/user';
import { generateSalt, hashPassword } from '../utils/password';

const USERS_STORAGE_KEY = 'moviepedia.users.v1';
const CURRENT_USER_STORAGE_KEY = 'moviepedia.currentUser.v1';

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) {
    return fallback;
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * Demo authentication service backed by localStorage.
 * Passwords are salted and hashed with PBKDF2 via Web Crypto before storage.
 * This is still client-side only and is not a replacement for server auth.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly currentUserSignal = signal<User | null>(this.readStoredSession());

  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.currentUserSignal() !== null);

  constructor() {
    const session = this.currentUserSignal();
    if (session && !this.readUsers().some((user) => user.username === session.username)) {
      this.clearSession();
    }
  }

  async signup(username: string, password: string): Promise<AuthResult> {
    const normalizedUsername = username.trim();
    if (!normalizedUsername || !password) {
      return { ok: false, error: 'All fields are required.' };
    }

    const users = this.readUsers();
    if (users.some((user) => user.username === normalizedUsername)) {
      return { ok: false, error: 'Username already exists. Please choose another.' };
    }

    const salt = generateSalt();
    const passwordHash = await hashPassword(password, salt);
    users.push({ username: normalizedUsername, passwordHash, salt });
    this.writeUsers(users);
    return { ok: true };
  }

  async login(username: string, password: string): Promise<AuthResult> {
    const normalizedUsername = username.trim();
    if (!normalizedUsername || !password) {
      return { ok: false, error: 'Username and password are required.' };
    }

    const user = this.readUsers().find((candidate) => candidate.username === normalizedUsername);
    if (!user) {
      return { ok: false, error: 'Invalid username or password.' };
    }

    const passwordHash = await hashPassword(password, user.salt);
    if (passwordHash !== user.passwordHash) {
      return { ok: false, error: 'Invalid username or password.' };
    }

    const session: User = { username: user.username };
    this.currentUserSignal.set(session);
    this.writeStorage(CURRENT_USER_STORAGE_KEY, JSON.stringify(session));
    return { ok: true };
  }

  logout(): void {
    this.clearSession();
  }

  deleteAccount(): AuthResult {
    const currentUser = this.currentUserSignal();
    if (!currentUser) {
      return { ok: false, error: 'No user is currently logged in.' };
    }

    const remainingUsers = this.readUsers().filter(
      (user) => user.username !== currentUser.username,
    );
    this.writeUsers(remainingUsers);
    this.clearSession();
    return { ok: true };
  }

  private readStoredSession(): User | null {
    if (typeof localStorage === 'undefined') {
      return null;
    }
    const parsed = safeParse<User | null>(localStorage.getItem(CURRENT_USER_STORAGE_KEY), null);
    return parsed && typeof parsed.username === 'string' ? { username: parsed.username } : null;
  }

  private readUsers(): StoredUser[] {
    if (typeof localStorage === 'undefined') {
      return [];
    }
    const parsed = safeParse<unknown>(localStorage.getItem(USERS_STORAGE_KEY), []);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (item): item is StoredUser =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as StoredUser).username === 'string' &&
        typeof (item as StoredUser).passwordHash === 'string' &&
        typeof (item as StoredUser).salt === 'string',
    );
  }

  private writeUsers(users: StoredUser[]): void {
    this.writeStorage(USERS_STORAGE_KEY, JSON.stringify(users));
  }

  private clearSession(): void {
    this.currentUserSignal.set(null);
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
    }
  }

  private writeStorage(key: string, value: string): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, value);
    }
  }
}
