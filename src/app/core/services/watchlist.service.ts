import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { Movie } from '../models/movie';
import { AuthService } from './auth.service';

const WATCHLISTS_STORAGE_KEY = 'moviepedia.watchlists.v1';
const GUEST_KEY = '__guest__';

type WatchlistMap = Record<string, Movie[]>;

function readWatchlists(): WatchlistMap {
  if (typeof localStorage === 'undefined') {
    return {};
  }
  try {
    const raw = localStorage.getItem(WATCHLISTS_STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    const result: WatchlistMap = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (Array.isArray(value)) {
        result[key] = value.filter(
          (movie): movie is Movie =>
            typeof movie === 'object' &&
            movie !== null &&
            typeof (movie as Movie).imdbID === 'string',
        );
      }
    }
    return result;
  } catch {
    return {};
  }
}

@Injectable({ providedIn: 'root' })
export class WatchlistService {
  private readonly auth = inject(AuthService);
  private readonly watchlists = signal<WatchlistMap>(readWatchlists());

  readonly movies = computed<Movie[]>(() => {
    const key = this.currentUserKey();
    return this.watchlists()[key] ?? [];
  });

  constructor() {
    // Move a guest's saved movies into their account as soon as they log in.
    effect(() => {
      const user = this.auth.currentUser();
      if (user) {
        untracked(() => this.mergeGuestInto(user.username));
      }
    });
  }

  add(movie: Movie): void {
    const key = this.currentUserKey();
    if (this.movies().some((existing) => existing.imdbID === movie.imdbID)) {
      return;
    }
    this.updateMap((map) => ({
      ...map,
      [key]: [...(map[key] ?? []), movie],
    }));
  }

  remove(imdbID: string): void {
    const key = this.currentUserKey();
    this.updateMap((map) => ({
      ...map,
      [key]: (map[key] ?? []).filter((movie) => movie.imdbID !== imdbID),
    }));
  }

  clearForUser(username: string): void {
    this.updateMap((map) => {
      const next = { ...map };
      delete next[username];
      return next;
    });
  }

  private currentUserKey(): string {
    return this.auth.currentUser()?.username ?? GUEST_KEY;
  }

  private mergeGuestInto(username: string): void {
    const map = this.watchlists();
    const guestMovies = map[GUEST_KEY] ?? [];
    if (guestMovies.length === 0) {
      return;
    }

    const existing = map[username] ?? [];
    const existingIds = new Set(existing.map((movie) => movie.imdbID));
    const merged = [...existing, ...guestMovies.filter((movie) => !existingIds.has(movie.imdbID))];

    this.updateMap((current) => {
      const next = { ...current };
      delete next[GUEST_KEY];
      next[username] = merged;
      return next;
    });
  }

  private updateMap(updater: (map: WatchlistMap) => WatchlistMap): void {
    const next = updater(this.watchlists());
    this.watchlists.set(next);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(WATCHLISTS_STORAGE_KEY, JSON.stringify(next));
    }
  }
}
