import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('signs up and logs in a user without storing a plain-text password', async () => {
    const signupResult = await service.signup('alice', 'secret123');
    expect(signupResult).toEqual({ ok: true });

    const storedUsers = localStorage.getItem('moviepedia.users.v1') ?? '';
    expect(storedUsers).toContain('alice');
    expect(storedUsers).not.toContain('secret123');

    const loginResult = await service.login('alice', 'secret123');
    expect(loginResult).toEqual({ ok: true });
    expect(service.currentUser()).toEqual({ username: 'alice' });
    expect(service.isAuthenticated()).toBe(true);
  });

  it('rejects duplicate usernames', async () => {
    await service.signup('alice', 'secret123');
    const result = await service.signup('alice', 'another-password');
    expect(result).toEqual({
      ok: false,
      error: 'Username already exists. Please choose another.',
    });
  });

  it('rejects invalid credentials', async () => {
    await service.signup('alice', 'secret123');
    const result = await service.login('alice', 'wrong-password');
    expect(result).toEqual({ ok: false, error: 'Invalid username or password.' });
    expect(service.isAuthenticated()).toBe(false);
  });

  it('logs out and deletes the account', async () => {
    await service.signup('alice', 'secret123');
    await service.login('alice', 'secret123');

    service.logout();
    expect(service.currentUser()).toBeNull();

    await service.login('alice', 'secret123');
    expect(service.deleteAccount()).toEqual({ ok: true });
    expect(service.currentUser()).toBeNull();

    const loginAfterDelete = await service.login('alice', 'secret123');
    expect(loginAfterDelete.ok).toBe(false);
  });
});
