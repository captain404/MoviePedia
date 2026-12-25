import { Injectable, signal } from '@angular/core';

export type ColorScheme = 'dark' | 'light';

const COLOR_SCHEME_STORAGE_KEY = 'moviepedia.colorScheme.v1';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly colorSchemeSignal = signal<ColorScheme>(this.readColorScheme());

  readonly colorScheme = this.colorSchemeSignal.asReadonly();

  constructor() {
    this.applyColorScheme(this.colorSchemeSignal());
  }

  toggle(): void {
    this.setColorScheme(this.colorSchemeSignal() === 'dark' ? 'light' : 'dark');
  }

  setColorScheme(scheme: ColorScheme): void {
    this.colorSchemeSignal.set(scheme);
    this.applyColorScheme(scheme);
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, scheme);
      } catch {
        // Storage can be unavailable in private browsing; the scheme still applies for the session.
      }
    }
  }

  private readColorScheme(): ColorScheme {
    if (typeof localStorage === 'undefined') {
      return 'dark';
    }
    try {
      return localStorage.getItem(COLOR_SCHEME_STORAGE_KEY) === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  }

  private applyColorScheme(scheme: ColorScheme): void {
    if (typeof document === 'undefined') {
      return;
    }
    document.documentElement.dataset['theme'] = scheme;
    document.documentElement.style.colorScheme = scheme;
  }
}
