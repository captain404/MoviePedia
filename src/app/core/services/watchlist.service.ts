import { Injectable, computed, inject, signal } from '@angular/core';
import { Movie } from '../models/movie';
import { AuthService } from './auth.service';

const WATCHLISTS_STORAGE_KEY = 'moviepedia.watchlists.v1';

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
    const username = this.auth.currentUser()?.username;
    if (!username) {
      return [];
    }
    return this.watchlists()[username] ?? [];
  });

  add(movie: Movie): void {
    const username = this.auth.currentUser()?.username;
    if (!username) {
      return;
    }
    if (this.movies().some((existing) => existing.imdbID === movie.imdbID)) {
      return;
    }
    this.updateMap((map) => ({
      ...map,
      [username]: [...(map[username] ?? []), movie],
    }));
  }

  remove(imdbID: string): void {
    const username = this.auth.currentUser()?.username;
    if (!username) {
      return;
    }
    this.updateMap((map) => ({
      ...map,
      [username]: (map[username] ?? []).filter((movie) => movie.imdbID !== imdbID),
    }));
  }

  clearForUser(username: string): void {
    this.updateMap((map) => {
      const next = { ...map };
      delete next[username];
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
